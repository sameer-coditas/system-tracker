// Test doubles for 02-notifications-integrations (test-cases.md §1: email is replaced by a controllable
// double that can be told to succeed, fail, or be slow).
export type EmailDoubleMode = "ok" | "fail" | "slow";

export interface SentEmail { to: string; from: string; subject: string; text: string; notificationId: string }

export interface EmailDouble {
  mode: EmailDoubleMode;
  slowMs: number;
  failure: string;
  sent: SentEmail[];
  calls: number;
  send(message: SentEmail): Promise<void>;
}

export function createEmailDouble(mode: EmailDoubleMode = "ok"): EmailDouble {
  const double: EmailDouble = {
    mode,
    slowMs: 10_000,
    failure: "provider refused connection",
    sent: [],
    calls: 0,
    async send(message) {
      double.calls += 1;
      if (double.mode === "fail") throw new Error(double.failure);
      if (double.mode === "slow") await new Promise((r) => setTimeout(r, double.slowMs));
      double.sent.push(message);
    },
  };
  return double;
}

/** Polls until `check` returns a truthy value or the timeout passes. */
export async function waitFor<T>(check: () => Promise<T> | T, timeoutMs = 5_000, stepMs = 25): Promise<T> {
  const end = Date.now() + timeoutMs;
  let last: T;
  do {
    last = await check();
    if (last) return last;
    await new Promise((r) => setTimeout(r, stepMs));
  } while (Date.now() < end);
  throw new Error(`waitFor timed out after ${timeoutMs} ms (last value: ${JSON.stringify(last)})`);
}

const DAY = 24 * 60 * 60 * 1000;
/**
 * STUB (11-data-retention: purge job). The real daily purge is owned by module 11; this stand-in applies the
 * PD-4 interim reading (live data purged on day 83 after closure, NFR-07) and calls this module's purge hook.
 */
export function purgeDueIncidents(
  closedIncidents: { id: string; closedAt: Date }[],
  now: Date,
): string[] {
  return closedIncidents.filter((i) => now.getTime() - i.closedAt.getTime() >= 83 * DAY).map((i) => i.id);
}
