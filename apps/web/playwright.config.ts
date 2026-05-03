import { defineConfig, devices } from "@playwright/test";

/**
 * Storied e2e smoke suite.
 *
 * Tests run against a dev server at BASE_URL (default localhost:3000).
 * They DO NOT spawn the dev server themselves — start it manually with
 * `pnpm dev` first, then `pnpm test:e2e`. Keeps test runs fast and avoids
 * port-in-use noise during local iteration.
 */
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
