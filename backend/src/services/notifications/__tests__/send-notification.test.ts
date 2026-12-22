import { describe, expect, it, vi } from "vitest";
import { ACCEPTED_CHANNELS } from "../channels";
import { createNotificationSender, NotificationValidationError, type NewNotificationRow } from "../send";

// Fixture ids (test-cases.md §2 users).
const ALEX = "00000000-0000-4000-8000-0000000000a1";
const SAM = "00000000-0000-4000-8000-0000000000a2";

function fakeDeps() {
  const inserted: NewNotificationRow[] = [];
  const store = {
    insertQueued: vi.fn(async (rows: NewNotificationRow[]) => {
      inserted.push(...rows);
      return rows.map((_, i) => `n-${inserted.length - rows.length + i + 1}`);
    }),
  };
  const queue = { wake: vi.fn(async () => {}) };
  return { store, queue, inserted, sender: createNotificationSender({ store, queue }) };
}

describe("send notification service (T-INT-003)", () => {
  it("TC-INT-001 — send-notification request accepted: one delivery per recipient per channel", async () => {
    const { sender, inserted, queue } = fakeDeps();
    const result = await sender.send({
      recipientUserIds: [ALEX, SAM],
      channels: ["in_app", "email"],
      subject: "Update due for INC-2026-0042",
      body: '"Card payments failing at checkout" — next update is due 15:45 IST.',
      link: "/incidents/INC-2026-0042",
      relatedIncidentId: "INC-2026-0042",
    });

    expect(result.ids).toHaveLength(4);
    expect(inserted).toHaveLength(4);
    const pairs = inserted.map((r) => `${r.recipientUserId}:${r.channel}`).sort();
    expect(pairs).toEqual([`${ALEX}:email`, `${ALEX}:in_app`, `${SAM}:email`, `${SAM}:in_app`].sort());
    for (const row of inserted) {
      expect(row.subject).toBe("Update due for INC-2026-0042");
      expect(row.body).toBe('"Card payments failing at checkout" — next update is due 15:45 IST.');
      expect(row.link).toBe("/incidents/INC-2026-0042");
      expect(row.relatedIncidentId).toBe("INC-2026-0042");
    }
    // Queued, then the worker is woken (BR-3): delivery is not done inside the request.
    expect(queue.wake).toHaveBeenCalledTimes(1);
  });

  it("TC-INT-002 — invalid requests and forbidden channels rejected, nothing queued", async () => {
    const { sender, store, queue } = fakeDeps();
    const base = { subject: "S", body: "B", link: "/incidents/INC-2026-0042" };

    await expect(sender.send({ ...base, recipientUserIds: [], channels: ["in_app"] })).rejects.toBeInstanceOf(
      NotificationValidationError,
    );
    for (const bad of ["sms", "phone", "teams"]) {
      await expect(
        sender.send({ ...base, recipientUserIds: [ALEX], channels: [bad as never] }),
      ).rejects.toBeInstanceOf(NotificationValidationError);
    }
    expect(store.insertQueued).not.toHaveBeenCalled();
    expect(queue.wake).not.toHaveBeenCalled();
    expect([...ACCEPTED_CHANNELS].sort()).toEqual(["email", "in_app", "slack_channel", "slack_dm"]);
  });

  it("rejects a missing subject or body and an invalid recipient id", async () => {
    const { sender, store } = fakeDeps();
    await expect(sender.send({ recipientUserIds: [ALEX], channels: ["in_app"], subject: " ", body: "B" })).rejects.toThrow(
      NotificationValidationError,
    );
    await expect(sender.send({ recipientUserIds: [ALEX], channels: ["in_app"], subject: "S", body: "" })).rejects.toThrow(
      NotificationValidationError,
    );
    await expect(sender.send({ recipientUserIds: ["not-a-uuid"], channels: ["in_app"], subject: "S", body: "B" })).rejects.toThrow(
      NotificationValidationError,
    );
    expect(store.insertQueued).not.toHaveBeenCalled();
  });

  it("de-duplicates a recipient and a channel named twice (one record per recipient per channel)", async () => {
    const { sender, inserted } = fakeDeps();
    await sender.send({ recipientUserIds: [ALEX, ALEX], channels: ["email", "email"], subject: "S", body: "B" });
    expect(inserted).toHaveLength(1);
  });

  it("refuses Slack channels while Slack delivery is not active (MVP: in-app and email only, T-INT-016)", async () => {
    const { sender, store } = fakeDeps();
    await expect(
      sender.send({ recipientUserIds: [ALEX], channels: ["slack_dm"], subject: "S", body: "B" }),
    ).rejects.toThrow(/Slack delivery is not available/);
    expect(store.insertQueued).not.toHaveBeenCalled();
  });
});
