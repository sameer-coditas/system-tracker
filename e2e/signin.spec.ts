import { expect, test } from "@playwright/test";
import { resetDb } from "./db";
import { EMAIL, PASSWORD, completeSsoAtProvider, signInWithPassword } from "./helpers";

test.beforeEach(async () => {
  await resetDb();
});

test("TC-ADM-001 — sign in with SSO over OIDC", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
  await page.getByRole("button", { name: "Sign in with SSO" }).click();
  await completeSsoAtProvider(page, EMAIL.alex);
  await expect(page).toHaveURL("http://localhost:5173/");
  await expect(page.getByRole("heading", { level: 1, name: "Home" })).toBeVisible();
  const banner = page.getByRole("banner");
  await expect(banner.getByText("Alex Chen")).toBeVisible();
  await expect(banner.getByText("Responder")).toBeVisible();
  const me = await page.request.get("/api/me");
  expect(await me.json()).toMatchObject({ name: "Alex Chen", role: "responder" });
});

test("TC-ADM-003 — SSO sign-in cancelled or failed at the provider", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Sign in with SSO" }).click();
  await completeSsoAtProvider(page, null);
  await expect(page).toHaveURL(/\/sign-in\?error=sso_failed/);
  await expect(page.getByRole("alert")).toContainText("Sign-in did not complete");
  await expect(page.getByRole("alert")).toContainText("Try again");
  expect((await page.request.get("/api/me")).status()).toBe(401);
});

test("TC-ADM-005 — email+password fallback when enabled", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("button", { name: "Sign in with SSO" })).toBeVisible();
  await expect(page.getByLabel("Work email")).toBeVisible();
  await signInWithPassword(page, EMAIL.sam);
  await expect(page.getByRole("banner").getByText("Sam Ortiz")).toBeVisible();
  await expect(page.getByRole("banner").getByText("Responder")).toBeVisible();
});

test("TC-ADM-007 — wrong password rejected", async ({ page }) => {
  await page.goto("/sign-in");
  for (const email of [EMAIL.sam, "nobody@example.com"]) {
    await page.getByLabel("Work email").fill(email);
    await page.getByLabel("Password").fill(`${PASSWORD}-wrong`);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("Email or password is not correct.")).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in/);
  }
  expect((await page.request.get("/api/me")).status()).toBe(401);
});

test("TC-ADM-009 — unauthenticated page request redirected to sign-in", async ({ page }) => {
  const apiCalls: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/api/admin") || r.url().includes("/api/teams")) apiCalls.push(r.url()); });
  for (const path of ["/", "/incidents", "/incidents/INC-2026-0042", "/admin/users"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(new RegExp(`/sign-in\\?next=${encodeURIComponent(path).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
    await expect(page.getByText("Priya Nair")).toHaveCount(0);
  }
  expect(apiCalls).toEqual([]);
  // UX-ADM-05: after signing in, the user lands on the page they asked for.
  await page.getByLabel("Work email").fill(EMAIL.priya);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
});

test("TC-ADM-029 — deactivated user is signed out and told on SSO sign-in (browser part)", async ({ page, browser }) => {
  const sam = await browser.newContext();
  const samPage = await sam.newPage();
  await signInWithPassword(samPage, EMAIL.sam);

  await signInWithPassword(page, EMAIL.priya, "/admin/users");
  await page.getByRole("link", { name: "Edit Sam Ortiz" }).click();
  await page.getByRole("button", { name: /Deactivate user/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Deactivate Sam Ortiz?");
  await dialog.getByRole("button", { name: "Deactivate" }).click();
  await expect(page.getByRole("row", { name: /Sam Ortiz/ })).toContainText("Inactive");

  await samPage.reload();
  await expect(samPage).toHaveURL(/\/sign-in/);
  await samPage.getByRole("button", { name: "Sign in with SSO" }).click();
  await completeSsoAtProvider(samPage, EMAIL.sam);
  await expect(samPage.getByRole("alert")).toContainText("Your account is deactivated");
  await sam.close();
});
