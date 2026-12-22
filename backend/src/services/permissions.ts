// Permission service — the single answer to "can user X do Y" (Spec §3, AC-02.2, BR-2).
// The actor's role is loaded fresh from the database on every request (AC-02.5), never cached in the session.
import type { GlobalRole } from "../entities/roles";

export const CAPABILITIES = [
  "incident.read",
  "incident.declare",
  "incident.work",
  "incident.severity.setInitial",
  "incident.severity.request",
  "incident.severity.change",
  "subscription.manageOwn",
  "admin.manage",
  "admin.manageOtherModules",
  "audit.read",
] as const;
export type Capability = (typeof CAPABILITIES)[number];

export interface Actor {
  id: string;
  role: GlobalRole;
  active: boolean;
}

export interface PermissionContext {
  /** Owner of the object, for "own" capabilities such as subscriptions. */
  ownerId?: string;
  incidentId?: string;
  /** Incident roles held by the actor (IC, Comms Lead, …). They never grant global capabilities (BR-1). */
  incidentRoles?: string[];
}

const RESPONDER: readonly Capability[] = [
  "incident.read",
  // OP-1 (provisional, PD-2): FR-ADM-02 wins over FR-INC-01 — Viewers cannot declare. Change only here.
  "incident.declare",
  "incident.work",
  "incident.severity.setInitial",
  "incident.severity.request",
  "subscription.manageOwn",
];

const GRANTS: Record<GlobalRole, ReadonlySet<Capability>> = {
  viewer: new Set<Capability>(["incident.read", "subscription.manageOwn"]),
  responder: new Set<Capability>(RESPONDER),
  // ASSUMPTION (OP-2): Admins also have every Responder capability.
  admin: new Set<Capability>([...RESPONDER, "incident.severity.change", "admin.manage", "admin.manageOtherModules", "audit.read"]),
};

export function can(actor: Actor | null | undefined, capability: Capability, ctx: PermissionContext = {}): boolean {
  if (!actor || !actor.active) return false;
  if (!GRANTS[actor.role]?.has(capability)) return false;
  if (capability === "subscription.manageOwn") return !!ctx.ownerId && ctx.ownerId === actor.id;
  return true;
}
