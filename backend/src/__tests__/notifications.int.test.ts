// 02-notifications-integrations — service-level integration tests (queue, workers, health, purge, live push)
// against a real Postgres test database. test-cases.md §4, FR-INT-02.
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import type { DataSource } from "typeorm";
import { createNotificationsModule, type NotificationsModule } from "../services/notifications/module";
import { createEmailDouble, purgeDueIncidents, waitFor, type EmailDouble } from "../../test-support/notifications-doubles.mts";
import { seedFixtures, wipe, type SeededIds } from "../../test-support/fixtures.mts";
import { describeDb, notificationsTestDataSource, TEST_SECRET_KEY, wipeNotifications } from "./notifications-helpers";

describeDb("02 notifications — delivery (integration)", () => {
  let ds: DataSource;
  let ids: SeededIds;
  let email: EmailDouble;
  let mod: NotificationsModule;
  let logs: { level: string; event: string; [k: string]: unknown }[];

  const build = () =>
    createNotificationsModule({
      dataSource: ds,
      appOrigin: "https://tracker.example.com",
      secretKey: TEST_SECRET_KEY,
      emailProvider: () => ({ send: (m) => email.send(m) }),
      retry: { delayMs: 0 },
      pollIntervalMs: 50,
      logger: (level, event, data) => logs.push({ level, event, ...data }),
    });

  const configureEmail = () =>
    mod.emailSettings.save(
      { senderAddress: "tracker@example.com", host: "smtp.example.com", username: "tracker", password: "smtp-secret-1" },
      ids.users.priya,
    );

  const rows = (where = "true", params: unknown[] = []) =>
    ds.query(`SELECT * FROM notifications WHERE ${where} ORDER BY created_at`, params);

  beforeAll(async () => {
    ds = await notificationsTestDataSource();
  });
  afterAll(async () => {
    await ds?.destroy();
  });

  beforeEach(async () => {
    await wipeNotifications(ds);
    await wipe((sql, p) => ds.query(sql, p as unknown[]));
    ids = await seedFixtures((sql, p) => ds.query(sql, p as unknown[]));
    email = createEmailDouble("ok");
    logs = [];
    mod = build();
    await configureEmail();
    await mod.start();
  });
  afterEach(async () => {
    await mod.stop();
  });

  it("TC-INT-001 — send-notification request accepted (records stored with subject, body and link)", async () => {
    const { ids: created } = await mod.sender.send({
      recipientUserIds: [ids.users.alex, ids.users.sam],
      channels: ["in_app", "email"],
      subject: "Update due for INC-2026-0042",
      body: "Card payments failing at checkout — next update due 15:45 IST.",
      link: "/incidents/INC-2026-0042",
      relatedIncidentId: "INC-2026-0042",
    });
    expect(created).toHaveLength(4);
    const stored = await rows();
    expect(stored).toHaveLength(4);
    for (const r of stored) {
      expect(r.subject).toBe("Update due for INC-2026-0042");
      expect(r.link).toBe("/incidents/INC-2026-0042");
      expect(r.related_incident_id).toBe("INC-2026-0042");
    }
  });

  it("TC-INT-002 — the database refuses any channel outside the four allowed values", async () => {
    await expect(
      ds.query(
        `INSERT INTO notifications (recipient_user_id, channel, subject, body) VALUES ($1,'sms','s','b')`,
        [ids.users.alex],
      ),
    ).rejects.toThrow(/notifications_channel_check/);
  });

  it("TC-INT-003 — in-app notification is pushed live to the recipient (functional part; p95 timing is the performance suite)", async () => {
    const received: { subject: string }[] = [];
    const unsubscribe = mod.hub.subscribe(ids.users.alex, (e) => {
      if (e.type === "notification") received.push(e.item);
    });
    const started = Date.now();
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["in_app"], subject: "You were paged", body: "INC-2026-0042" });
    await waitFor(() => received.length === 1, 2_000);
    expect(Date.now() - started).toBeLessThan(2_000);
    expect(received[0].subject).toBe("You were paged");
    const list = await mod.reader.list(ids.users.alex);
    expect(list.unreadCount).toBe(1);
    expect(list.items[0].subject).toBe("You were paged");
    unsubscribe();
  });

  it("TC-INT-006 — email delivered with subject, body and link (functional part; ≤ 30 s p95 is the performance suite)", async () => {
    await mod.sender.send({
      recipientUserIds: [ids.users.mei],
      channels: ["email"],
      subject: "You are paged: INC-2026-0042",
      body: "Card payments failing at checkout",
      link: "/incidents/INC-2026-0042",
    });
    const sent = await waitFor(() => email.sent.length === 1 && email.sent, 5_000);
    expect(sent[0].to).toBe("mei.tanaka@example.com");
    expect(sent[0].from).toBe("tracker@example.com");
    expect(sent[0].subject).toBe("You are paged: INC-2026-0042");
    expect(sent[0].text).toContain("Card payments failing at checkout");
    expect(sent[0].text).toContain("https://tracker.example.com/incidents/INC-2026-0042");
    const [row] = await rows(`channel='email'`);
    expect(row.delivery_state).toBe("sent");
    expect(row.sent_at).not.toBeNull();
  });

  it("TC-INT-009 — email failure is logged and retried; in-app unaffected", async () => {
    email.mode = "fail";
    const inApp: unknown[] = [];
    mod.hub.subscribe(ids.users.alex, (e) => e.type === "notification" && inApp.push(e));
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["in_app", "email"], subject: "S", body: "B" });

    await waitFor(() => inApp.length === 1, 2_000);
    await waitFor(() => email.calls >= 2, 5_000); // first attempt + at least one retry (count not asserted, OP-3)

    const failure = logs.find((l) => l.event === "notification.delivery_failed");
    expect(failure).toMatchObject({
      level: "warn",
      channel: "email",
      recipient: "alex.chen@example.com",
      error: "provider refused connection",
    });
    const [row] = await rows(`channel='email'`);
    expect(row.delivery_state).toBe("queued");
    expect(row.attempt_count).toBeGreaterThanOrEqual(2);
    expect(row.last_error).toBe("provider refused connection");
    const [inAppRow] = await rows(`channel='in_app'`);
    expect(inAppRow.delivery_state).toBe("sent");
  });

  it.skip("TC-INT-011 — retry count and back-off [Blocked by OP-3]", () => {});

  it("TC-INT-012 — email failing marks the email channel failing (banner data); in-app still arrives", async () => {
    email.mode = "fail";
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["email"], subject: "S1", body: "B" });
    const health = await waitFor(async () => {
      const h = await mod.health.current();
      const e = h.find((c) => c.channel === "email");
      return e?.state === "failing" && h;
    }, 5_000);
    const emailHealth = health.find((c) => c.channel === "email")!;
    expect(emailHealth.failingSince).toBeInstanceOf(Date);
    expect(emailHealth.lastError).toBe("provider refused connection");
    expect(emailHealth.queuedCount).toBe(1);
    expect(health.find((c) => c.channel === "in_app")?.state).toBe("healthy");

    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["in_app"], subject: "Still here", body: "B" });
    await waitFor(async () => (await mod.reader.list(ids.users.alex)).items.some((i) => i.subject === "Still here"), 2_000);
  });

  it("TC-INT-014 — channel returns to healthy once queued retries succeed (no banner)", async () => {
    email.mode = "fail";
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["email"], subject: "S", body: "B" });
    await waitFor(async () => (await mod.health.current()).find((c) => c.channel === "email")?.state === "failing", 5_000);
    email.mode = "ok";
    const healthy = await waitFor(async () => {
      const e = (await mod.health.current()).find((c) => c.channel === "email");
      return e?.state === "healthy" && e;
    }, 5_000);
    expect(healthy.failingSince).toBeNull();
    expect(healthy.queuedCount).toBe(0);
  });

  it("TC-INT-015 — queued notifications are delivered exactly once after recovery", async () => {
    email.mode = "fail";
    for (const who of ["alex", "sam", "mei"] as const) {
      await mod.sender.send({ recipientUserIds: [ids.users[who]], channels: ["email"], subject: `Down ${who}`, body: "B" });
    }
    await waitFor(async () => (await rows(`channel='email' AND attempt_count >= 1`)).length === 3, 5_000);
    email.mode = "ok";
    await waitFor(async () => (await rows(`channel='email' AND delivery_state='sent'`)).length === 3, 5_000);
    // Let the worker keep polling for a while: nothing may be sent twice.
    await new Promise((r) => setTimeout(r, 300));
    expect(email.sent).toHaveLength(3);
    expect(new Set(email.sent.map((m) => m.notificationId)).size).toBe(3);
  });

  it("TC-INT-017 — delivery is asynchronous: the request returns right after queuing", async () => {
    email.mode = "slow";
    email.slowMs = 10_000;
    const started = Date.now();
    await mod.sender.send({ recipientUserIds: [ids.users.mei], channels: ["email"], subject: "S", body: "B" });
    expect(Date.now() - started).toBeLessThan(1_000);
    const [row] = await rows(`channel='email'`);
    expect(row.delivery_state).toBe("queued");
    expect(email.sent).toHaveLength(0);
  });

  it("TC-INT-018 — notification records deleted with the incident (day 82 keeps, day 83 deletes, re-run no-op)", async () => {
    const closedAt = new Date("2026-12-01T00:00:00Z");
    for (let i = 0; i < 5; i++) {
      await mod.sender.send({
        recipientUserIds: [ids.users.alex],
        channels: ["in_app"],
        subject: `INC-2026-0031 note ${i}`,
        body: "Orders DB replica lag",
        relatedIncidentId: "INC-2026-0031",
      });
    }
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["in_app"], subject: "Unrelated", body: "B" });
    const closed = [{ id: "INC-2026-0031", closedAt }];
    const day = (n: number) => new Date(closedAt.getTime() + n * 86_400_000);

    expect(await mod.purge.forIncidents(purgeDueIncidents(closed, day(82)))).toBe(0);
    expect(await rows()).toHaveLength(6);

    expect(day(83).toISOString().slice(0, 10)).toBe("2027-02-22");
    expect(await mod.purge.forIncidents(purgeDueIncidents(closed, day(83)))).toBe(5);
    const left = await rows();
    expect(left).toHaveLength(1);
    expect(left[0].subject).toBe("Unrelated");

    expect(await mod.purge.forIncidents(purgeDueIncidents(closed, day(83)))).toBe(0);
    expect(await rows()).toHaveLength(1);
  });

  it.skip("TC-INT-019 — page reaches on-call ≤ 30 s on every paging channel [needs 06-people-oncall paging; performance suite]", () => {});

  it.skip("TC-INT-020 — user-chosen notification channels [Blocked by OP-4]", () => {});

  it("TC-INT-053 — email settings: the password is stored encrypted, never in plain text (email part)", async () => {
    const [row] = await ds.query(`SELECT * FROM integration_configs WHERE kind='email'`);
    expect(row).toBeTruthy();
    expect(JSON.stringify(row)).not.toContain("smtp-secret-1");
    const view = await mod.emailSettings.get();
    expect(view).toMatchObject({ configured: true, senderAddress: "tracker@example.com", host: "smtp.example.com", username: "tracker", secretSet: true });
    expect(JSON.stringify(view)).not.toContain("smtp-secret-1");
  });

  it("email not configured: deliveries stay queued and the email channel reports failing", async () => {
    await ds.query(`DELETE FROM integration_configs WHERE kind='email'`);
    await mod.sender.send({ recipientUserIds: [ids.users.alex], channels: ["email"], subject: "S", body: "B" });
    const e = await waitFor(async () => {
      const h = (await mod.health.current()).find((c) => c.channel === "email");
      return h?.state === "failing" && h;
    }, 5_000);
    expect(e.lastError).toBe("Email delivery is not configured");
    expect(email.calls).toBe(0);
  });
});
