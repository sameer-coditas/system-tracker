// "Send notification" for every module (T-INT-003, AC-02.1, AC-02.6, BR-1–BR-3). This module only delivers:
// recipients, channels and timing come from the caller (Spec §2.2).
import { ACTIVE_CHANNELS, isAcceptedChannel, type NotificationChannel } from "./channels";

export const SEVERITIES = ["SEV1", "SEV2", "SEV3", "SEV4"] as const;
export type Severity = (typeof SEVERITIES)[number];

export interface SendNotificationRequest {
  /** System Tracker user ids. */
  recipientUserIds: string[];
  channels: NotificationChannel[];
  subject: string;
  body: string;
  /** Link to the related object, e.g. /incidents/INC-2026-0042 (app-relative) or an absolute URL. */
  link?: string | null;
  /** Ties the records to an incident so they are deleted with it (AC-02.7). */
  relatedIncidentId?: string | null;
  /** Shown as glyph + text next to incident notifications (NFR-09). */
  severity?: Severity | null;
}

export interface NewNotificationRow {
  recipientUserId: string;
  channel: NotificationChannel;
  subject: string;
  body: string;
  link: string | null;
  relatedIncidentId: string | null;
  severity: Severity | null;
}

export class NotificationValidationError extends Error {
  constructor(readonly fields: Record<string, string>) {
    super(`Invalid notification request: ${Object.values(fields).join(" ")}`);
  }
}

export interface SenderDeps {
  store: { insertQueued(rows: NewNotificationRow[]): Promise<string[]> };
  queue: { wake(): Promise<void> | void };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateSendRequest(req: SendNotificationRequest): NewNotificationRow[] {
  const fields: Record<string, string> = {};
  const recipients = [...new Set(Array.isArray(req.recipientUserIds) ? req.recipientUserIds : [])];
  const channels = [...new Set(Array.isArray(req.channels) ? req.channels : [])];

  if (recipients.length === 0) fields.recipients = "Name at least one recipient.";
  else if (!recipients.every((r) => typeof r === "string" && UUID.test(r))) fields.recipients = "Recipients must be user ids.";

  if (channels.length === 0) fields.channels = "Name at least one channel.";
  else if (!channels.every(isAcceptedChannel)) {
    fields.channels = "Channels must be in-app, email, Slack DM or Slack channel.";
  } else if (channels.includes("slack_channel")) {
    // Slack channel posts address a channel, not users; they arrive with Slack delivery in v1 (T-INT-018).
    fields.channels = "Slack delivery is not available in this version.";
  } else if (!channels.every((c) => ACTIVE_CHANNELS.includes(c))) {
    fields.channels = "Slack delivery is not available in this version.";
  }

  const subject = typeof req.subject === "string" ? req.subject.trim() : "";
  const body = typeof req.body === "string" ? req.body.trim() : "";
  if (!subject) fields.subject = "Subject is required.";
  else if (subject.length > 300) fields.subject = "Subject must be at most 300 characters.";
  if (!body) fields.body = "Body is required.";
  if (req.link != null && (typeof req.link !== "string" || req.link.length > 2000)) fields.link = "Link is invalid.";
  if (req.severity != null && !(SEVERITIES as readonly string[]).includes(req.severity)) fields.severity = "Unknown severity.";
  if (req.relatedIncidentId != null && (typeof req.relatedIncidentId !== "string" || req.relatedIncidentId.length > 64)) {
    fields.relatedIncidentId = "Related incident is invalid.";
  }
  if (Object.keys(fields).length) throw new NotificationValidationError(fields);

  const rows: NewNotificationRow[] = [];
  for (const recipientUserId of recipients) {
    for (const channel of channels) {
      rows.push({
        recipientUserId,
        channel,
        subject,
        body,
        link: req.link ?? null,
        relatedIncidentId: req.relatedIncidentId ?? null,
        severity: req.severity ?? null,
      });
    }
  }
  return rows;
}

export function createNotificationSender(deps: SenderDeps) {
  return {
    /** Validates, stores one queued record per recipient per channel, wakes the worker and returns at once (BR-3). */
    async send(req: SendNotificationRequest): Promise<{ ids: string[] }> {
      const rows = validateSendRequest(req);
      const ids = await deps.store.insertQueued(rows);
      await deps.queue.wake();
      return { ids };
    },
  };
}
export type NotificationSender = ReturnType<typeof createNotificationSender>;
