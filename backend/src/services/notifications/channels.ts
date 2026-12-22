// AC-02.6, BR-1, BR-2: the only channels that exist. No SMS, phone, voice or non-Slack chat channel.
export const ACCEPTED_CHANNELS = ["in_app", "email", "slack_dm", "slack_channel"] as const;
export type NotificationChannel = (typeof ACCEPTED_CHANNELS)[number];

/**
 * Channels delivered in this build. MVP (FR-INT-02 P0): in-app and email. Slack DM and Slack channel are
 * added in v1 (T-INT-018); until then requests for them are refused rather than queued forever (T-INT-016).
 */
export const ACTIVE_CHANNELS: readonly NotificationChannel[] = ["in_app", "email"];

export const isAcceptedChannel = (c: unknown): c is NotificationChannel =>
  typeof c === "string" && (ACCEPTED_CHANNELS as readonly string[]).includes(c);
