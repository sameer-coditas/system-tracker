import { expect, type Page } from "@playwright/test";

export const PASSWORD = "Correct-Horse-7";
export const EMAIL = {
  priya: "priya.nair@example.com",
  alex: "alex.chen@example.com",
  sam: "sam.ortiz@example.com",
  jordan: "jordan.lee@example.com",
} as const;

/** Email+password fallback sign-in (enabled in the e2e stack). */
export async function signInWithPassword(page: Page, email: string, next?: string) {
  await page.goto(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/sign-in/);
}

/** Continue at the test SSO provider's page as `email`, or cancel when email is null. */
export async function completeSsoAtProvider(page: Page, email: string | null) {
  await expect(page.getByRole("heading", { name: /test SSO provider/ })).toBeVisible();
  if (email) {
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Continue" }).click();
  } else {
    await page.getByRole("button", { name: "Cancel" }).click();
  }
}
