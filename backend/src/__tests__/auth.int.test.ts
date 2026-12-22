import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { describeDb, setupTestEnv, testConfig, USERS, type TestEnv } from "./helpers";
import { startMockIdp, type MockIdp } from "../../test-support/mock-idp.mts";

const hidden = (html: string) =>
  Object.fromEntries([...html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)">/g)].map((m) => [m[1], m[2].replace(/&amp;/g, "&").replace(/&quot;/g, '"')]));
const setCookies = (res: request.Response): string[] => ([] as string[]).concat(res.headers["set-cookie"] ?? []);
const cookiePair = (res: request.Response, name: string) => setCookies(res).find((c) => c.startsWith(`${name}=`))?.split(";")[0];

/** Drive the mock IdP's OIDC login page like a browser would; returns the form_post fields for the app callback. */
async function oidcLogin(authorizeUrl: string, email: string | null): Promise<Record<string, string>> {
  const page = await fetch(authorizeUrl).then((r) => r.text());
  const body = new URLSearchParams({ ...hidden(page), email: email ?? "", decision: email ? "allow" : "cancel" });
  const post = await fetch(new URL("/authorize/decision", authorizeUrl), { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded" } });
  return hidden(await post.text());
}

describeDb("FR-ADM-01 sign-in", () => {
  let idp: MockIdp;
  let env: TestEnv;
  const callbackUrl = "http://localhost:5173/api/auth/sso/callback";

  beforeAll(async () => {
    idp = await startMockIdp({ samlAcsUrl: callbackUrl, samlAudience: "system-tracker" });
  });
  afterAll(async () => {
    await idp?.close();
  });

  const oidcEnv = (extra: Parameters<typeof testConfig>[0] = {}) =>
    setupTestEnv({
      ...extra,
      sso: { ...testConfig().sso, protocol: "oidc", oidc: { issuer: idp.issuer, clientId: "system-tracker", clientSecret: "test-secret", allowInsecure: true } },
    });

  async function signInWithOidc(e: TestEnv, email: string | null, next = "/") {
    const start = await request(e.app).get(`/api/auth/sso/start?next=${encodeURIComponent(next)}`);
    expect(start.status).toBe(302);
    const tx = cookiePair(start, "st_sso");
    expect(tx).toBeDefined();
    const fields = await oidcLogin(start.headers.location, email);
    return request(e.app).post("/api/auth/sso/callback").set("Cookie", tx!).type("form").send(fields);
  }

  it("TC-ADM-001 — sign in with SSO over OIDC (API part; browser flow in e2e/)", async () => {
    env = await oidcEnv();
    const cb = await signInWithOidc(env, USERS.alex.email, "/incidents/INC-2026-0042");
    expect(cb.status).toBe(303);
    expect(cb.headers.location).toBe("/incidents/INC-2026-0042");
    const session = cookiePair(cb, "st_session");
    expect(session).toBeDefined();
    const me = await request(env.app).get("/api/me").set("Cookie", session!);
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ name: "Alex Chen", email: USERS.alex.email, role: "responder", timezone: "Asia/Kolkata" });
  });

  it("TC-ADM-002 — sign in with SSO over SAML", async () => {
    env = await setupTestEnv({
      sso: { ...testConfig().sso, protocol: "saml", saml: { entryPoint: idp.samlEntryPoint, issuer: "system-tracker", idpCert: idp.samlPublicKeyPem, idpIssuer: idp.samlIssuer } },
    });
    const start = await request(env.app).get("/api/auth/sso/start?next=/status");
    expect(start.status).toBe(302);
    expect(start.headers.location).toMatch(new RegExp(`^${idp.samlEntryPoint}\\?SAMLRequest=`));

    const ok = await request(env.app).post("/api/auth/sso/callback").type("form")
      .send({ SAMLResponse: idp.samlResponse({ email: USERS.jordan.email }), RelayState: "/status" });
    expect(ok.status).toBe(303);
    expect(ok.headers.location).toBe("/status");
    const session = cookiePair(ok, "st_session");
    const me = await request(env.app).get("/api/me").set("Cookie", session!);
    expect(me.body).toMatchObject({ name: "Jordan Lee", role: "viewer" });

    const before = await env.ds.query(`SELECT count(*)::int AS n FROM sessions`);
    const bad = await request(env.app).post("/api/auth/sso/callback").type("form")
      .send({ SAMLResponse: idp.samlResponse({ email: USERS.jordan.email, sign: "invalid" }), RelayState: "/" });
    expect(bad.status).toBe(303);
    expect(bad.headers.location).toBe("/sign-in?error=sso_failed");
    expect(cookiePair(bad, "st_session")).toBeUndefined();
    const after = await env.ds.query(`SELECT count(*)::int AS n FROM sessions`);
    expect(after[0].n).toBe(before[0].n);
  });

  it("TC-ADM-003 — SSO sign-in cancelled or failed at the provider", async () => {
    env = await oidcEnv();
    const cb = await signInWithOidc(env, null);
    expect(cb.status).toBe(303);
    expect(cb.headers.location).toBe("/sign-in?error=sso_failed");
    expect(cookiePair(cb, "st_session")).toBeUndefined();
    const n = await env.ds.query(`SELECT count(*)::int AS n FROM sessions`);
    expect(n[0].n).toBe(0);
  });

  it.skip("TC-ADM-004 — first-time SSO user and SSO group mapping (Blocked by OP-3)", () => {});

  it("TC-ADM-005 — email+password fallback when enabled", async () => {
    env = await setupTestEnv({ passwordFallback: true });
    const cfg = await request(env.app).get("/api/auth/config");
    expect(cfg.body.passwordFallback).toBe(true);
    const res = await request(env.app).post("/api/auth/password").send({ email: USERS.sam.email, password: "Correct-Horse-7" });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ name: "Sam Ortiz", role: "responder" });
    expect(res.body.user.passwordHash).toBeUndefined();
    const me = await request(env.app).get("/api/me").set("Cookie", cookiePair(res, "st_session")!);
    expect(me.body.role).toBe("responder");
  });

  it("TC-ADM-006 — email+password fallback when disabled", async () => {
    env = await setupTestEnv({ passwordFallback: false });
    const cfg = await request(env.app).get("/api/auth/config");
    expect(cfg.body.passwordFallback).toBe(false);
    const res = await request(env.app).post("/api/auth/password").send({ email: USERS.sam.email, password: "Correct-Horse-7" });
    expect(res.status).toBe(404);
    expect(cookiePair(res, "st_session")).toBeUndefined();
    const n = await env.ds.query(`SELECT count(*)::int AS n FROM sessions`);
    expect(n[0].n).toBe(0);
  });

  it("TC-ADM-007 — wrong password rejected", async () => {
    env = await setupTestEnv({ passwordFallback: true });
    const wrong = await request(env.app).post("/api/auth/password").send({ email: USERS.sam.email, password: "nope" });
    const unknown = await request(env.app).post("/api/auth/password").send({ email: "nobody@example.com", password: "nope" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual({ error: "Email or password is not correct." });
    expect(unknown.body).toEqual(wrong.body);
    expect(cookiePair(wrong, "st_session")).toBeUndefined();
    expect(cookiePair(unknown, "st_session")).toBeUndefined();
  });

  it.skip("TC-ADM-008 — password rules and reset flow (Blocked by OP-4)", () => {});

  it("TC-ADM-010 — unauthenticated API request rejected", async () => {
    env = await setupTestEnv();
    for (const path of ["/api/incidents", "/api/admin/users", "/api/severity-levels", "/api/teams", "/api/me"]) {
      const res = await request(env.app).get(path);
      expect(res.status, path).toBe(401);
      expect(res.body, path).toEqual({ error: "Not signed in" });
    }
  });

  it("TC-ADM-012 — all traffic over TLS", async () => {
    env = await setupTestEnv({ enforceHttps: true, trustProxy: true });
    const page = await request(env.app).get("/api/me");
    expect(page.status).toBe(308);
    expect(page.headers.location).toMatch(/^https:\/\//);
    expect(page.text ?? "").toBe("");
    const post = await request(env.app).post("/api/auth/password").send({ email: USERS.sam.email, password: "Correct-Horse-7" });
    expect(post.status).toBe(403);
    expect(cookiePair(post, "st_session")).toBeUndefined();

    const secure = await request(env.app).post("/api/auth/password").set("X-Forwarded-Proto", "https")
      .send({ email: USERS.sam.email, password: "Correct-Horse-7" });
    expect(secure.status).toBe(200);
    expect(secure.headers["strict-transport-security"]).toMatch(/max-age=\d+/);
    const cookie = setCookies(secure).find((c) => c.startsWith("st_session="))!;
    expect(cookie).toMatch(/;\s*HttpOnly/i);
    expect(cookie).toMatch(/;\s*Secure/i);
  });

  it("TC-ADM-029 — Admin deactivates a user", async () => {
    env = await oidcEnv();
    const sam = await env.cookieFor("sam");
    const priya = await env.cookieFor("priya");
    expect((await request(env.app).get("/api/me").set("Cookie", sam)).status).toBe(200);

    const off = await request(env.app).post(`/api/admin/users/${env.ids.users.sam}/deactivate`).set("Cookie", priya);
    expect(off.status).toBe(200);
    expect(off.body.active).toBe(false);

    const next = await request(env.app).get("/api/me").set("Cookie", sam);
    expect(next.status).toBe(401);

    const again = await signInWithOidc(env, USERS.sam.email);
    expect(again.status).toBe(303);
    expect(again.headers.location).toBe("/sign-in?error=deactivated");
    expect(cookiePair(again, "st_session")).toBeUndefined();

    const list = await request(env.app).get("/api/admin/users").set("Cookie", priya);
    const row = list.body.find((u: { email: string }) => u.email === USERS.sam.email);
    expect(row).toMatchObject({ name: "Sam Ortiz", active: false });
  });

  it("signs out: the session no longer works", async () => {
    env = await setupTestEnv();
    const alex = await env.cookieFor("alex");
    expect((await request(env.app).post("/api/auth/sign-out").set("Cookie", alex)).status).toBe(204);
    expect((await request(env.app).get("/api/me").set("Cookie", alex)).status).toBe(401);
  });

  it("refuses an off-site return URL after sign-in (UX-ADM-05, no open redirect)", async () => {
    env = await oidcEnv();
    const cb = await signInWithOidc(env, USERS.alex.email, "//evil.example.com/x");
    expect(cb.headers.location).toBe("/");
  });
});

describe("TC-ADM-011 — inbound webhook outside the session check", () => {
  it.skip("TC-ADM-011 — inbound webhook is outside the sign-in session check (P1; needs 02-notifications-integrations webhook)", () => {});
});
