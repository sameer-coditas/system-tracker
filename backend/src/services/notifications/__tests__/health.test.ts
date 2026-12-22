import { describe, expect, it } from "vitest";
import { nextHealth, type ChannelHealthState } from "../health";

const t0 = new Date("2026-12-22T10:08:00Z");
const t1 = new Date("2026-12-22T10:09:00Z");

const healthy: ChannelHealthState = { channel: "email", state: "healthy", failingSince: null, lastError: null };

describe("channel health rules (T-INT-007)", () => {
  it("a failure on a healthy channel makes it failing from that moment", () => {
    const next = nextHealth(healthy, { ok: false, error: "connect ECONNREFUSED", at: t0 });
    expect(next).toEqual({ channel: "email", state: "failing", failingSince: t0, lastError: "connect ECONNREFUSED" });
  });

  it("further failures keep the original failing-since time and update the last error", () => {
    const failing = nextHealth(healthy, { ok: false, error: "first", at: t0 });
    const next = nextHealth(failing, { ok: false, error: "second", at: t1 });
    expect(next.failingSince).toEqual(t0);
    expect(next.lastError).toBe("second");
  });

  it("a success makes the channel healthy again and clears the error", () => {
    const failing = nextHealth(healthy, { ok: false, error: "x", at: t0 });
    expect(nextHealth(failing, { ok: true, at: t1 })).toEqual(healthy);
  });
});
