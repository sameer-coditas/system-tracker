import { describe, expect, it } from "vitest";
import { can, CAPABILITIES, type Actor, type Capability } from "../permissions";

const admin: Actor = { id: "u-priya", role: "admin", active: true };
const responder: Actor = { id: "u-alex", role: "responder", active: true };
const viewer: Actor = { id: "u-jordan", role: "viewer", active: true };

describe("Permission service (Spec §3)", () => {
  it("TC-ADM-019 — Responder (even the IC) cannot change severity (permission check; 04 API part runs when 04 exists)", () => {
    // Being IC is an incident role (BR-1): it does not grant the global capability.
    expect(can(responder, "incident.severity.change", { incidentRoles: ["IC"] })).toBe(false);
    expect(can(responder, "incident.severity.change")).toBe(false);
  });

  it("TC-ADM-020 — Viewer cannot change severity (permission check; 04 API part runs when 04 exists)", () => {
    expect(can(viewer, "incident.severity.change")).toBe(false);
  });

  it("TC-ADM-021 — Admin may change severity", () => {
    expect(can(admin, "incident.severity.change", { incidentId: "INC-2026-0042" })).toBe(true);
  });

  it("TC-ADM-022 — Viewer cannot declare an incident (OP-1 provisional reading; 04 API part runs when 04 exists)", () => {
    expect(can(viewer, "incident.declare")).toBe(false);
    expect(can(viewer, "incident.severity.setInitial")).toBe(false);
  });

  it("TC-ADM-023 — Admin has every Responder capability (OP-2 assumption)", () => {
    const responderCaps = CAPABILITIES.filter((c) => can(responder, c));
    expect(responderCaps).toEqual(expect.arrayContaining<Capability>(["incident.declare", "incident.work", "incident.severity.request"]));
    for (const c of responderCaps) expect(can(admin, c), c).toBe(true);
  });

  it("refuses every capability to a deactivated user", () => {
    for (const c of CAPABILITIES) expect(can({ ...admin, active: false }, c, { ownerId: admin.id })).toBe(false);
  });

  it("own-subscription capability needs the subscription owner to be the actor (AC-02.3)", () => {
    expect(can(viewer, "subscription.manageOwn", { ownerId: viewer.id })).toBe(true);
    expect(can(viewer, "subscription.manageOwn", { ownerId: responder.id })).toBe(false);
    expect(can(viewer, "subscription.manageOwn")).toBe(false);
  });
});
