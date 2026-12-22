import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { resetDb } from "./db";
import { EMAIL, PASSWORD, signInWithPassword } from "./helpers";

test.beforeEach(async () => {
  await resetDb();
});

test.describe("360 px phone", () => {
  test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });

  test("TC-ADM-057 — sign-in and Admin screens on a 360 px phone", async ({ page }) => {
    const noHorizontalScroll = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const targetsAtLeast44 = async (scope: string) => {
      const small = await page.locator(`${scope} button:visible, ${scope} a:visible, ${scope} input:visible, ${scope} select:visible`).evaluateAll((els) =>
        els
          .filter((e) => !(e instanceof HTMLInputElement && (e.type === "radio" || e.type === "checkbox")))
          .map((e) => ({ text: (e.textContent || e.getAttribute("aria-label") || e.id).trim(), h: e.getBoundingClientRect().height }))
          .filter((x) => x.h < 44),
      );
      expect(small, `touch targets < 44px in ${scope}`).toEqual([]);
    };

    await page.goto("/sign-in");
    await noHorizontalScroll();
    await targetsAtLeast44("main");
    await page.getByLabel("Work email").fill(EMAIL.priya);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).not.toHaveURL(/sign-in/);

    // Admin › Users via the ☰ menu (UX-ADM-02/03).
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Admin" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
    await noHorizontalScroll();
    await targetsAtLeast44("main");

    await page.getByRole("link", { name: "Edit Jordan Lee" }).click();
    await noHorizontalScroll();
    await targetsAtLeast44("main");
    await page.getByRole("radio", { name: /Responder/ }).check();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Jordan Lee").first()).toBeVisible();
    await expect(page.locator("main")).toContainText("Responder");
    await noHorizontalScroll();
  });
});

test("TC-ADM-058 — keyboard and screen-reader access", async ({ page }) => {
  const scan = async (label: string) => {
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), label).toEqual([]);
  };
  await page.goto("/sign-in");
  await expect(page.getByLabel("Work email")).toBeVisible();
  await scan("sign-in");
  await signInWithPassword(page, EMAIL.priya, "/admin/users");
  await expect(page.getByRole("row", { name: /Jordan Lee/ })).toBeVisible();
  await scan("users");
  await page.goto("/admin/teams");
  await expect(page.getByRole("row", { name: /Payments/ })).toBeVisible();
  await scan("teams");
  await page.goto("/admin/severity-levels");
  await expect(page.getByRole("row", { name: /SEV1/ })).toBeVisible();
  await scan("severity levels");
  await page.goto("/admin/users/new");
  await page.getByRole("button", { name: "Add user" }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await scan("user form with errors");

  // Edit role with the keyboard only.
  await page.goto("/admin/users");
  await expect(page.getByRole("row", { name: /Jordan Lee/ })).toBeVisible();
  const editLink = page.getByRole("link", { name: "Edit Jordan Lee" });
  for (let i = 0; i < 60 && !(await editLink.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(editLink).toBeFocused();
  const outline = await editLink.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline, "focus is visible").not.toBe("none");
  await page.keyboard.press("Enter");
  const responder = page.getByRole("radio", { name: /Responder/ });
  await expect(responder).toBeVisible();
  for (let i = 0; i < 30 && !(await page.getByRole("radio", { name: /Viewer/ }).evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowUp"); // Viewer → Responder
  await expect(responder).toBeChecked();
  const save = page.getByRole("button", { name: "Save changes" });
  for (let i = 0; i < 30 && !(await save.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("row", { name: /Jordan Lee/ })).toContainText("Responder");
});
