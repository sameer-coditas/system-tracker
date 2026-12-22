import { describe, expect, it } from "vitest";
import request from "supertest";
import { describeDb, setupTestEnv, type TestEnv } from "./helpers";
import { can, type Actor, type Capability } from "../services/permissions";
import { PUBLIC_ROUTE_ALLOWLIST, VIEWER_WRITE_ALLOWLIST, listRegisteredRoutes } from "../routes/registry";

// Spec §3 — expected answers per row (Admin, Responder, Viewer). OP-1 and OP-2 provisional readings.
const MATRIX: [string, Capability, [boolean, boolean, boolean]][] = [
  ["Read non-private incidents, status, services", "incident.read", [true, true, true]],
  ["Declare and work incidents", "incident.declare", [true, true, false]],
  ["Work incidents", "incident.work", [true, true, false]],
  ["Set initial severity", "incident.severity.setInitial", [true, true, false]],
  ["Request a severity change", "incident.severity.request", [true, true, false]],
  ["Change an incident's severity after declaration", "incident.severity.change", [true, false, false]],
  ["Manage users, teams, severity definitions", "admin.manage", [true, false, false]],
  ["Manage rotas, services, cadences, templates", "admin.manageOtherModules", [true, false, false]],
  ["View audit log", "audit.read", [true, false, false]],
];

describe("TC-ADM-016/017/018 — cross-module permission cases", () => {
  it.skip("TC-ADM-016 — Viewer is read-only in the UI and API (needs 04-incident-management incident page and edit-title API)", () => {});
  it.skip("TC-ADM-017 — Viewer can manage own subscriptions (cross-module: 07-communication subscriptions)", () => {});
  it.skip("TC-ADM-018 — Viewer cannot change another user's subscriptions (cross-module: 07-communication subscriptions)", () => {});
});

describeDb("FR-ADM-02 role-based access", () => {
  let env: TestEnv;

  it("TC-ADM-014 — permission matrix enforced server-side", async () => {
    env = await setupTestEnv();
    const actors: Actor[] = [
      { id: env.ids.users.priya, role: "admin", active: true },
      { id: env.ids.users.alex, role: "responder", active: true },
      { id: env.ids.users.jordan, role: "viewer", active: true },
    ];
    for (const [row, cap, expected] of MATRIX) {
      expect(actors.map((a) => can(a, cap)), row).toEqual(expected);
    }
    // Own subscriptions: every role, own only.
    for (const a of actors) expect(can(a, "subscription.manageOwn", { ownerId: a.id })).toBe(true);

    // Rows whose API lives in this module, called as Priya, Alex and Jordan.
    const cookies = { admin: await env.cookieFor("priya"), responder: await env.cookieFor("alex"), viewer: await env.cookieFor("jordan") };
    for (const [role, cookie] of Object.entries(cookies)) {
      const isAdmin = role === "admin";
      expect((await request(env.app).get("/api/severity-levels").set("Cookie", cookie)).status, `${role} read severity`).toBe(200);
      expect((await request(env.app).get("/api/teams").set("Cookie", cookie)).status, `${role} read teams`).toBe(200);
      expect((await request(env.app).get("/api/admin/users").set("Cookie", cookie)).status, `${role} manage users`).toBe(isAdmin ? 200 : 403);
      const sev = await request(env.app).patch("/api/admin/severity-levels/SEV4").set("Cookie", cookie).send({ example: "Internal dashboard broken" });
      expect(sev.status, `${role} manage severity`).toBe(isAdmin ? 200 : 403);
      const team = await request(env.app).patch(`/api/admin/teams/${env.ids.teams.web}`).set("Cookie", cookie).send({ slackChannel: "#team-web" });
      expect(team.status, `${role} manage teams`).toBe(isAdmin ? 200 : 403);
    }
  });

  it("TC-ADM-015 — hidden controls are not the only protection", async () => {
    env = await setupTestEnv();
    const alex = await env.cookieFor("alex");
    const users = await env.ds.query(`SELECT count(*)::int AS n FROM users`);
    const create = await request(env.app).post("/api/admin/users").set("Cookie", alex)
      .send({ name: "Lena Brooks", email: "lena.brooks@example.com", timezone: "Europe/London", role: "responder" });
    expect(create.status).toBe(403);
    const edit = await request(env.app).patch("/api/admin/severity-levels/SEV1").set("Cookie", alex).send({ example: "changed" });
    expect(edit.status).toBe(403);
    expect((await env.ds.query(`SELECT count(*)::int AS n FROM users`))[0].n).toBe(users[0].n);
    expect((await env.ds.query(`SELECT example FROM severity_definitions WHERE level='SEV1'`))[0].example).toBe("Checkout unavailable for all users");
  });

  it("TC-ADM-024 — every endpoint has an authorization check", async () => {
    env = await setupTestEnv();
    const viewer = await env.cookieFor("jordan");
    const routes = listRegisteredRoutes(env.apiRouter);
    expect(routes.length).toBeGreaterThan(10);
    const fill = (p: string) => p.replace(":id", "00000000-0000-4000-8000-000000000000").replace(":level", "SEV3");
    for (const r of routes) {
      const key = `${r.method} ${r.path}`;
      // Every mounted route must have been declared with an access rule.
      expect(r.access, `${key} has no access rule`).toBeDefined();
      if (r.access!.kind === "public") {
        expect(PUBLIC_ROUTE_ALLOWLIST, `${key} is public but not on the sign-in allowlist`).toContain(key);
        continue;
      }
      const call = (cookie?: string) => {
        const t = (request(env.app) as any)[r.method.toLowerCase()](`/api${fill(r.path)}`);
        return cookie ? t.set("Cookie", cookie) : t;
      };
      const anon = await call().send({});
      expect(anon.status, `${key} without credentials`).toBe(401);
      expect(JSON.stringify(anon.body), key).toBe(JSON.stringify({ error: "Not signed in" }));
      if (r.method !== "GET" && !VIEWER_WRITE_ALLOWLIST.includes(key)) {
        const v = await call(viewer).send({});
        expect(v.status, `${key} as Viewer`).toBe(403);
      }
    }
  });

  it("TC-ADM-025 — role change takes effect on the next request (adapted: Admin route; the add-note API belongs to 05)", async () => {
    env = await setupTestEnv();
    const sam = await env.cookieFor("sam");
    const priya = await env.cookieFor("priya");
    expect((await request(env.app).get("/api/admin/users").set("Cookie", sam)).status).toBe(403);
    await request(env.app).patch(`/api/admin/users/${env.ids.users.sam}`).set("Cookie", priya).send({ role: "admin" }).expect(200);
    expect((await request(env.app).get("/api/admin/users").set("Cookie", sam)).status).toBe(200);
    await request(env.app).patch(`/api/admin/users/${env.ids.users.sam}`).set("Cookie", priya).send({ role: "viewer" }).expect(200);
    expect((await request(env.app).get("/api/admin/users").set("Cookie", sam)).status).toBe(403);
    expect((await request(env.app).get("/api/me").set("Cookie", sam)).body.role).toBe("viewer");
  });

  it("TC-ADM-037 — non-Admins cannot call Admin APIs", async () => {
    env = await setupTestEnv();
    const before = await env.ds.query(`SELECT (SELECT count(*) FROM teams)::int AS t, (SELECT example FROM severity_definitions WHERE level='SEV1') AS e`);
    for (const who of ["alex", "jordan"] as const) {
      const c = await env.cookieFor(who);
      const calls: [string, request.Test][] = [
        ["list users", request(env.app).get("/api/admin/users").set("Cookie", c)],
        ["create team", request(env.app).post("/api/admin/teams").set("Cookie", c).send({ name: "Data" })],
        ["delete team", request(env.app).delete(`/api/admin/teams/${env.ids.teams.web}`).set("Cookie", c)],
        ["update severity definition", request(env.app).patch("/api/admin/severity-levels/SEV1").set("Cookie", c).send({ example: "x" })],
        ["read audit log", request(env.app).get("/api/admin/audit-log").set("Cookie", c)],
      ];
      for (const [label, call] of calls) {
        expect((await call).status, `${who} ${label}`).toBe(403);
      }
    }
    const after = await env.ds.query(`SELECT (SELECT count(*) FROM teams)::int AS t, (SELECT example FROM severity_definitions WHERE level='SEV1') AS e`);
    expect(after).toEqual(before);
  });
});
