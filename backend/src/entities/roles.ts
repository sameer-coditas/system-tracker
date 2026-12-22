// BR-1 / AC-02.1: exactly three global roles. Incident roles (IC, Comms Lead, Scribe, SME) are not global roles.
export const GLOBAL_ROLES = ["admin", "responder", "viewer"] as const;
export type GlobalRole = (typeof GLOBAL_ROLES)[number];

export function isGlobalRole(value: unknown): value is GlobalRole {
  return typeof value === "string" && (GLOBAL_ROLES as readonly string[]).includes(value);
}
