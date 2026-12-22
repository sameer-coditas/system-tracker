import { expect, test } from "@playwright/test";
import { resetDb } from "./db";
import { EMAIL, signInWithPassword } from "./helpers";

test.beforeEach(async () => {
  await resetDb();
});

test("TC-ADM-026 — Admin creates a user", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/users");
  await page.getByRole("link", { name: "Add user" }).click();
  await page.getByLabel("Name").fill("Lena Brooks");
  await page.getByLabel("Email").fill("lena.brooks@example.com");
  await page.getByLabel("Time zone").selectOption("Europe/London");
  await page.getByRole("radio", { name: /Responder/ }).check();
  await page.getByRole("checkbox", { name: "Web" }).check();
  await page.getByRole("button", { name: "Add user" }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);
  const row = page.getByRole("row", { name: /Lena Brooks/ });
  await expect(row).toContainText("Responder");
  await expect(row).toContainText("Europe/London");
  await expect(row).toContainText("Web");
  await expect(row).toContainText("Active");
});

test("TC-ADM-027 — user form validation (browser part)", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/users/new");
  await page.getByLabel("Name").fill("Lena Brooks");
  await page.getByLabel("Email").fill("lena@");
  await page.getByLabel("Time zone").selectOption("Europe/London");
  await page.getByRole("radio", { name: /Responder/ }).check();
  await page.getByRole("button", { name: "Add user" }).click();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Enter a full email address, for example name@example.com").first()).toBeVisible();
  await page.goto("/admin/users");
  await expect(page.getByRole("row", { name: /Lena Brooks/ })).toHaveCount(0);
});

test("TC-ADM-028 — Admin edits a user's role and time zone", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/users");
  await page.getByRole("link", { name: "Edit Jordan Lee" }).click();
  await page.getByRole("radio", { name: /Responder/ }).check();
  await page.getByLabel("Time zone").selectOption("America/New_York");
  await page.getByRole("button", { name: "Save changes" }).click();
  const row = page.getByRole("row", { name: /Jordan Lee/ });
  await expect(row).toContainText("Responder");
  await expect(row).toContainText("America/New_York");
});

test("TC-ADM-031 — Admin creates a team", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/teams");
  await page.getByRole("link", { name: "Add team" }).click();
  await page.getByLabel("Team name").fill("Data");
  await page.getByLabel("Add member").selectOption({ label: "Ravi Kumar" });
  await page.getByLabel("Add member").selectOption({ label: "Mei Tanaka" });
  await page.getByLabel("Lead").selectOption({ label: "Ravi Kumar" });
  await page.getByLabel("Slack channel").fill("#team-data");
  await page.getByLabel("Email list").fill("data@example.com");
  await page.getByRole("button", { name: "Save team" }).click();
  await expect(page).toHaveURL(/\/admin\/teams$/);
  const row = page.getByRole("row", { name: /Data/ });
  await expect(row).toContainText("Ravi Kumar");
  await expect(row).toContainText("2");
  await expect(row).toContainText("#team-data");
  await expect(row).toContainText("data@example.com");
});

test("TC-ADM-035 — Admin console navigation entries", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin");
  const nav = page.getByRole("navigation", { name: "Admin" });
  for (const [name, path] of [
    ["Users", "/admin/users"], ["Teams", "/admin/teams"], ["Severity levels", "/admin/severity-levels"],
    ["On-call rotas", "/admin/rotas"], ["Services", "/admin/services"],
    ["Update cadences & templates", "/admin/cadences-templates"], ["Data retention", "/admin/data-retention"],
  ] as const) {
    const link = nav.getByRole("link", { name: new RegExp(`^${name.replace("&", "&")}`) });
    await expect(link, name).toBeVisible();
    await expect(link, name).toHaveAttribute("href", path);
  }
});

test("TC-ADM-036 — non-Admins cannot reach Admin pages", async ({ browser }) => {
  for (const who of [EMAIL.alex, EMAIL.jordan]) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const adminCalls: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/api/admin")) adminCalls.push(r.url()); });
    await signInWithPassword(page, who);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Admin" })).toHaveCount(0);
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("You don't have access to this page");
    await expect(page.getByText("You need the Admin role to open this page.")).toBeVisible();
    await expect(page.getByText("priya.nair@example.com")).toHaveCount(0);
    expect(adminCalls, who).toEqual([]);
    expect((await page.request.get("/api/admin/users")).status(), who).toBe(403);
    await ctx.close();
  }
});

test("TC-ADM-022 — Viewer has no Declare incident button (UI part; 04 API part runs when 04 exists)", async ({ page }) => {
  await signInWithPassword(page, EMAIL.jordan);
  await expect(page.getByRole("link", { name: "Declare incident" })).toHaveCount(0);
});

test("TC-ADM-039 — Admin edits a severity level", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/severity-levels");
  const before = await page.getByRole("row").allInnerTexts();
  await page.getByRole("link", { name: "Edit SEV3" }).click();
  await page.getByLabel("Example (shown at declaration)").fill("Report export slow for one team");
  await page.getByRole("button", { name: "Save SEV3" }).click();
  await expect(page.getByRole("status")).toContainText("SEV3 was saved.");
  await expect(page.getByRole("row", { name: /SEV3/ })).toContainText("Report export slow for one team");
  const after = await page.getByRole("row").allInnerTexts();
  for (const lvl of ["SEV1", "SEV2", "SEV4"]) {
    expect(after.find((r) => r.includes(lvl)), lvl).toBe(before.find((r) => r.includes(lvl)));
  }
});

test("TC-ADM-054 — Admin forms resist injection (browser part)", async ({ page }) => {
  const name = `<script>alert(1)</script>'; DROP TABLE teams;--`;
  let dialogFired = false;
  page.on("dialog", async (d) => { dialogFired = true; await d.dismiss(); });
  await signInWithPassword(page, EMAIL.priya, "/admin/teams/new");
  await page.getByLabel("Team name").fill(name);
  await page.getByRole("button", { name: "Save team" }).click();
  await expect(page).toHaveURL(/\/admin\/teams$/);
  await expect(page.getByRole("cell", { name })).toBeVisible();
  expect(await page.locator("main script").count()).toBe(0);
  expect(dialogFired).toBe(false);
});

test("TC-ADM-056 — Admin tasks within 3 clicks", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya);
  // Change a user's role: Admin › Users › user row.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Admin" }).click(); // 1 (lands on Users)
  await page.getByRole("link", { name: "Edit Jordan Lee" }).click(); // 2
  await expect(page.getByRole("radio", { name: /Responder/ })).toBeVisible();
  // Edit a severity level: Admin › Severity levels › level.
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Admin" }).click(); // 1
  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Severity levels" }).click(); // 2
  await page.getByRole("link", { name: "Edit SEV3" }).click(); // 3
  await expect(page.getByLabel("Example (shown at declaration)")).toBeVisible();
});

test("TC-ADM-059 — no meaning by colour alone", async ({ page }) => {
  await signInWithPassword(page, EMAIL.priya, "/admin/users");
  await page.emulateMedia({ colorScheme: "light" });
  await page.addStyleTag({ content: "html { filter: grayscale(1) !important; }" });
  await expect(page.getByRole("row", { name: /Priya Nair/ })).toContainText("Admin");
  await expect(page.getByRole("row", { name: /Jordan Lee/ })).toContainText("Viewer");
  await expect(page.getByRole("row", { name: /Alex Chen/ })).toContainText("Active");
  await page.goto("/admin/severity-levels");
  await page.addStyleTag({ content: "html { filter: grayscale(1) !important; }" });
  for (const [glyph, lvl] of [["◆", "SEV1"], ["▲", "SEV2"], ["●", "SEV3"], ["○", "SEV4"]]) {
    await expect(page.getByRole("row", { name: new RegExp(lvl) })).toContainText(glyph);
  }
});

test.skip("TC-ADM-030 — times shown in the user's own time zone (E2E part needs the 04 incident page; unit part passes in frontend)", () => {});
test.skip("TC-ADM-040 — description and example shown on the declare form (cross-module: 04 declare form; component part passes in frontend)", () => {});
test.skip("TC-ADM-016 — Viewer is read-only on the incident page (needs 04-incident-management)", () => {});
