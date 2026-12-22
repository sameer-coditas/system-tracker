import { describe, expect, it } from "vitest";
import request from "supertest";
import { describeDb, setupTestEnv, type TestEnv } from "./helpers";

const LENA = { name: "Lena Brooks", email: "lena.brooks@example.com", timezone: "Europe/London", role: "responder" };

describeDb("FR-ADM-03 administration — users", () => {
  let env: TestEnv;

  it("TC-ADM-026 — Admin creates a user (API part; browser flow in e2e/)", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const res = await request(env.app).post("/api/admin/users").set("Cookie", priya).send({ ...LENA, teamIds: [env.ids.teams.web] });
    expect(res.status).toBe(201);
    const list = await request(env.app).get("/api/admin/users").set("Cookie", priya);
    const lena = list.body.find((u: { email: string }) => u.email === LENA.email);
    expect(lena).toMatchObject({ name: "Lena Brooks", role: "responder", timezone: "Europe/London", active: true });
    expect(lena.teams.map((t: { name: string }) => t.name)).toEqual(["Web"]);
  });

  it("TC-ADM-027 — user form validation", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const count = async () => (await env.ds.query(`SELECT count(*)::int AS n FROM users`))[0].n;
    const before = await count();
    const cases: [Record<string, unknown>, string, string][] = [
      [{ ...LENA, email: "lena@" }, "email", "Enter a full email address, for example name@example.com"],
      [{ ...LENA, timezone: "Mars/Base" }, "timezone", "Choose a valid time zone"],
      [{ ...LENA, role: undefined }, "role", "Choose one global role: Admin, Responder or Viewer"],
    ];
    for (const [body, field, message] of cases) {
      const res = await request(env.app).post("/api/admin/users").set("Cookie", priya).send(body);
      expect(res.status, field).toBe(400);
      expect(res.body.fields, field).toEqual({ [field]: message });
    }
    expect(await count()).toBe(before);
  });

  it("TC-ADM-028 — Admin edits a user's role and time zone (API part; browser flow in e2e/)", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const res = await request(env.app).patch(`/api/admin/users/${env.ids.users.jordan}`).set("Cookie", priya)
      .send({ role: "responder", timezone: "America/New_York" });
    expect(res.status).toBe(200);
    const list = await request(env.app).get("/api/admin/users").set("Cookie", priya);
    expect(list.body.find((u: { name: string }) => u.name === "Jordan Lee")).toMatchObject({ role: "responder", timezone: "America/New_York" });
  });

  it("rejects a duplicate email with a field error", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const res = await request(env.app).post("/api/admin/users").set("Cookie", priya).send({ ...LENA, email: "SAM.ORTIZ@example.com" });
    expect(res.status).toBe(409);
    expect(res.body.fields).toEqual({ email: "A user with this email already exists" });
  });
});

describeDb("FR-ADM-03 administration — teams", () => {
  let env: TestEnv;
  const DATA = (ids: TestEnv["ids"]) => ({
    name: "Data", memberIds: [ids.users.ravi, ids.users.mei], leadId: ids.users.ravi, slackChannel: "#team-data", emailList: "data@example.com",
  });

  it("TC-ADM-031 — Admin creates a team (API part; browser flow in e2e/)", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const res = await request(env.app).post("/api/admin/teams").set("Cookie", priya).send(DATA(env.ids));
    expect(res.status).toBe(201);
    const teams = await request(env.app).get("/api/teams").set("Cookie", priya);
    const data = teams.body.find((t: { name: string }) => t.name === "Data");
    expect(data).toMatchObject({ name: "Data", lead: { name: "Ravi Kumar" }, slackChannel: "#team-data", emailList: "data@example.com" });
    expect(data.members.map((m: { name: string }) => m.name).sort()).toEqual(["Mei Tanaka", "Ravi Kumar"]);
  });

  it("TC-ADM-032 — Admin edits team members and lead", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const res = await request(env.app).patch(`/api/admin/teams/${env.ids.teams.web}`).set("Cookie", priya)
      .send({ memberIds: [env.ids.users.sam, env.ids.users.jordan], leadId: env.ids.users.jordan });
    expect(res.status).toBe(200);
    const teams = await request(env.app).get("/api/teams").set("Cookie", await env.cookieFor("alex"));
    const web = teams.body.find((t: { name: string }) => t.name === "Web");
    expect(web.members.map((m: { name: string }) => m.name).sort()).toEqual(["Jordan Lee", "Sam Ortiz"]);
    expect(web.lead.name).toBe("Jordan Lee");
    // Team membership read interface used by 03, 06, 08, 10.
    const members = await env.services.teams.membersOf(env.ids.teams.web);
    expect(members.map((m) => m.name).sort()).toEqual(["Jordan Lee", "Sam Ortiz"]);
  });

  it("TC-ADM-033 — Admin deletes a team that owns nothing", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const created = await request(env.app).post("/api/admin/teams").set("Cookie", priya).send(DATA(env.ids));
    const del = await request(env.app).delete(`/api/admin/teams/${created.body.id}`).set("Cookie", priya);
    expect(del.status).toBe(204);
    const teams = await request(env.app).get("/api/teams").set("Cookie", priya);
    expect(teams.body.map((t: { name: string }) => t.name)).not.toContain("Data");
    const users = await request(env.app).get("/api/admin/users").set("Cookie", priya);
    for (const name of ["Ravi Kumar", "Mei Tanaka"]) {
      const u = users.body.find((x: { name: string }) => x.name === name);
      expect(u.teams.map((t: { name: string }) => t.name), name).not.toContain("Data");
    }
  });

  it.skip("TC-ADM-034 — deleting a team that owns services or rotas (Blocked by OP-5)", () => {});

  it("refuses to delete a team that owns services or rotas (Plan §8: only teams that own nothing until OP-5)", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    env.services.teams.registerOwnershipCheck(async (teamId) => (teamId === env.ids.teams.payments ? ["1 service"] : []));
    const res = await request(env.app).delete(`/api/admin/teams/${env.ids.teams.payments}`).set("Cookie", priya);
    expect(res.status).toBe(409);
    expect((await env.ds.query(`SELECT count(*)::int AS n FROM teams WHERE id=$1`, [env.ids.teams.payments]))[0].n).toBe(1);
  });
});

describeDb("FR-ADM-04 severity definitions", () => {
  let env: TestEnv;

  it("TC-ADM-039 — Admin edits a severity level (API part; browser flow in e2e/)", async () => {
    env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const before = (await request(env.app).get("/api/severity-levels").set("Cookie", priya)).body;
    const res = await request(env.app).patch("/api/admin/severity-levels/SEV3").set("Cookie", priya).send({ example: "Report export slow for one team" });
    expect(res.status).toBe(200);
    const after = (await request(env.app).get("/api/severity-levels").set("Cookie", priya)).body;
    expect(after.find((l: { level: string }) => l.level === "SEV3").example).toBe("Report export slow for one team");
    for (const lvl of ["SEV1", "SEV2", "SEV4"]) {
      expect(after.find((l: { level: string }) => l.level === lvl), lvl).toEqual(before.find((l: { level: string }) => l.level === lvl));
    }
  });

  it("TC-ADM-041 — only Admins edit severity definitions", async () => {
    env = await setupTestEnv();
    const res = await request(env.app).patch("/api/admin/severity-levels/SEV1").set("Cookie", await env.cookieFor("alex")).send({ example: "changed" });
    expect(res.status).toBe(403);
    const sev1 = (await request(env.app).get("/api/severity-levels").set("Cookie", await env.cookieFor("alex"))).body[0];
    expect(sev1).toMatchObject({ level: "SEV1", example: "Checkout unavailable for all users" });
  });

  it("TC-ADM-042 — rules readable by other modules", async () => {
    env = await setupTestEnv();
    const sev2 = await env.services.severity.get("SEV2");
    expect(sev2).toMatchObject({ pagingRuleLabel: "Primary on-call immediately, all hours", updateCadenceMinutes: 60, postmortemRequired: true });
    await request(env.app).patch("/api/admin/severity-levels/SEV2").set("Cookie", await env.cookieFor("priya"))
      .send({ updateCadence: "every_30_min", postmortemRequired: false }).expect(200);
    expect(await env.services.severity.get("SEV2")).toMatchObject({ updateCadenceMinutes: 30, postmortemRequired: false });
  });

  it("rejects values outside the allowed paging rules and cadences", async () => {
    env = await setupTestEnv();
    const res = await request(env.app).patch("/api/admin/severity-levels/SEV1").set("Cookie", await env.cookieFor("priya")).send({ pagingRule: "sometimes" });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields)).toEqual(["pagingRule"]);
  });
});

describeDb("Non-functional — security", () => {
  it("TC-ADM-054 — Admin forms resist injection (API part; rendering checked in frontend and e2e/)", async () => {
    const env = await setupTestEnv();
    const priya = await env.cookieFor("priya");
    const name = `<script>alert(1)</script>'; DROP TABLE teams;--`;
    const res = await request(env.app).post("/api/admin/teams").set("Cookie", priya).send({ name });
    expect(res.status).toBe(201);
    const teams = await request(env.app).get("/api/teams").set("Cookie", priya);
    expect(teams.status).toBe(200);
    expect(teams.body.map((t: { name: string }) => t.name)).toContain(name);
    expect(res.headers["content-type"]).toMatch(/application\/json/);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });
});

describe("Non-functional — infrastructure", () => {
  it.skip("TC-ADM-055 — encryption at rest (infrastructure check on the deployed environment)", () => {});
});
