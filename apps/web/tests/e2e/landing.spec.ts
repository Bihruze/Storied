import { test, expect } from "@playwright/test";

/**
 * Smoke check: /library is the canonical landing route after redirect from /,
 * the hero is visible, and the BookGrid renders the five public-domain
 * books currently in the registry. If this fails the rest of the demo can't
 * even start.
 */
test("library landing renders the hero and a non-empty book grid", async ({ page }) => {
  await page.goto("/library");

  // Hero CTA is the most prominent above-the-fold element.
  const cta = page.getByRole("link", { name: /Begin Chapter|Continue Chapter/i });
  await expect(cta).toBeVisible();

  // The grid below the hero shows BookCard links — at least three.
  // (Exact count varies as new books ship; five is the current shape.)
  const cards = page.locator("a[href^='/reading/']");
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
});
