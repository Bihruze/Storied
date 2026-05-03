import { test, expect } from "@playwright/test";

/**
 * Smoke check: a fresh learner (no profile in localStorage) gets the
 * onboarding modal on the very first page they land on. The modal title
 * is keyed off `onboarding.welcome` — "Welcome to Storied" in EN.
 */
test("fresh profile triggers onboarding modal", async ({ page, context }) => {
  // Wipe persisted state for a clean slate.
  await context.clearCookies();
  await page.goto("/library");
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();

  const dialog = page.getByRole("dialog").first();
  await expect(dialog).toBeVisible();
  // Use the radix DialogTitle role to disambiguate from the agent message
  // bubble inside the same dialog that quotes the title back.
  await expect(
    dialog.getByRole("heading", { name: /Welcome to Storied/i }),
  ).toBeVisible();
});
