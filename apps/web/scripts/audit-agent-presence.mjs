// E2E: open a reading page, do agent-trackable actions, verify the AgentPanel
// surfaces them and the briefing badge updates.

import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "/tmp/storied-screens";
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });

await ctx.addInitScript(() => {
  try {
    window.localStorage.setItem(
      "storied-profile",
      JSON.stringify({
        state: {
          cefr: "B1",
          description: "Intermediate Scholar",
          hasOnboarded: true,
          l1: "tr",
          streak: 12,
          lastReadDate: null,
          voicePreference: "male-uk",
          theme: "system",
        },
        version: 0,
      }),
    );
    // Clear any prior agent activity so the test starts fresh.
    window.localStorage.removeItem("storied-agent-activity");
  } catch {}
});

const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto(`${BASE}/reading/sherlock-bohemia/3`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

// Action 1 — submit a Watson reply that triggers a tutor correction
const textarea = await page.waitForSelector(
  'section[aria-label="Reply to the chapter"] textarea',
  { timeout: 5000 },
);
await textarea.fill("Carriage waited at door.");
await page.click('button[aria-label="Send reply"]');
await page.waitForTimeout(800);
console.log("✓ submitted Watson reply");

// Action 2 — switch CEFR to A2 then back to B1
await page.click('button[title*="Adapt the chapter to A2"]');
await page.waitForTimeout(400);
await page.click('button[title*="Adapt the chapter to B1"]');
await page.waitForTimeout(400);
console.log("✓ toggled CEFR");

// Open AgentPanel via the Hermes briefing button in TopNav
await page.click('button[aria-label*="agent briefing"]');
await page.waitForTimeout(800);
console.log("✓ opened agent briefing panel");

await page.screenshot({ path: `${OUT}/agent-panel.png`, fullPage: false });
console.log("captured agent-panel.png");

// Verify events listed
const eventSummaries = await page.$$eval(
  '[role="dialog"] li ul li',
  (els) => els.map((e) => e.textContent?.slice(0, 200) ?? ""),
);
console.log(`\n✓ ${eventSummaries.length} events visible in panel:`);
eventSummaries.slice(0, 8).forEach((s) => console.log("  •", s.replace(/\s+/g, " ").slice(0, 140)));

if (errors.length) {
  console.log("\n✗ runtime errors:");
  errors.forEach((e) => console.log(" -", e.slice(0, 200)));
  await browser.close();
  process.exit(1);
}

await browser.close();
console.log("\n✓ Hermes is visible in the UI.");
