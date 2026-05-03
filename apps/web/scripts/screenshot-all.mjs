// Take screenshots of every page for visual review.
import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "/tmp/storied-screens";
await mkdir(OUT, { recursive: true });

const ROUTES = [
  ["library", "/library"],
  ["reading-1", "/reading/sherlock-bohemia/1"],
  ["reading-3", "/reading/sherlock-bohemia/3"],
  ["reading-4", "/reading/sherlock-bohemia/4"],
  ["lexicon", "/lexicon"],
  ["speaking", "/speaking"],
  ["journal", "/journal"],
  ["sanctuary", "/sanctuary"],
];

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

// Pre-set localStorage to mark onboarding done (so the modal never blocks
// screenshots) but leave all progress fields at their fresh defaults — the
// app's "before any reading" state is what we want to capture by default.
await ctx.addInitScript(() => {
  try {
    window.localStorage.setItem(
      "storied-profile",
      JSON.stringify({
        state: {
          cefr: "A2",
          description: "New scholar",
          hasOnboarded: true,
          l1: "tr",
          streak: 0,
          lastReadDate: null,
          readDays: [],
          voicePreference: "male-uk",
          theme: "system",
        },
        version: 0,
      }),
    );
  } catch {}
});

for (const [name, route] of ROUTES) {
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 15000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log(`captured ${name}`);
  await page.close();
}
await browser.close();
console.log("\nscreens at " + OUT);
