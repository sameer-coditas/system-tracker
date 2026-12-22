// Channel health (T-INT-007, AC-02.5, NFR-11): derived from delivery results.
import type { NotificationChannel } from "./channels";

export interface ChannelHealthState {
  channel: NotificationChannel;
  state: "healthy" | "failing";
  failingSince: Date | null;
  lastError: string | null;
}

export type DeliveryResult = { ok: true; at: Date } | { ok: false; error: string; at: Date };

/** A success makes a channel healthy; a failure makes it failing from the first failure since the last success. */
export function nextHealth(prev: ChannelHealthState, result: DeliveryResult): ChannelHealthState {
  if (result.ok) return { channel: prev.channel, state: "healthy", failingSince: null, lastError: null };
  return {
    channel: prev.channel,
    state: "failing",
    failingSince: prev.state === "failing" && prev.failingSince ? prev.failingSince : result.at,
    lastError: result.error,
  };
}

export const healthyState = (channel: NotificationChannel): ChannelHealthState => ({
  channel,
  state: "healthy",
  failingSince: null,
  lastError: null,
});
