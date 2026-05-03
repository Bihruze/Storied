// End-to-end test: open the reading page in hermes mode, submit a Watson
// reply that should trigger a transfer-error correction, verify the in-
// character correction shows up AND the call hit /api/agent/tutor-shadow.

import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
});

const apiCalls = [];
page.on("request", (req) => {
  if (req.url().includes("/api/agent/")) {
    apiCalls.push({ url: req.url(), method: req.method() });
  }
});

const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

await page.goto(`${BASE}/reading/sherlock-bohemia/3`, { waitUntil: "networkidle" });

// Skip onboarding if it's open
const skipBtn = await page.$('button:has-text("Skip")');
if (skipBtn) {
  await skipBtn.click();
  await page.waitForTimeout(400);
}

// Find the Watson reply textarea
const textarea = await page.waitForSelector('section[aria-label="Reply to the chapter"] textarea', { timeout: 5000 });
console.log("✓ found Watson reply textarea");

await textarea.fill("Carriage waited at door.");
console.log("✓ typed test phrase");

// Find and click the Reply button
await page.click('button[aria-label="Send reply"]');
console.log("✓ clicked Reply");

// Wait for the in-character correction to appear
const correctionText = await page.waitForSelector('text=/Did you mean.*carriage/i', {
  timeout: 7000,
});
const correctionContent = await correctionText.textContent();
console.log("✓ correction surfaced:", correctionContent?.slice(0, 100));

// Verify the API was actually called
const tutorCall = apiCalls.find((c) => c.url.endsWith("/api/agent/tutor-shadow"));
if (!tutorCall) {
  console.log("✗ /api/agent/tutor-shadow was NOT called");
  console.log("  observed calls:", apiCalls);
  await browser.close();
  process.exit(1);
}
console.log("✓ /api/agent/tutor-shadow was called:", tutorCall.method);

if (errors.length) {
  console.log("\n✗ runtime errors:");
  errors.forEach((e) => console.log("  -", e.slice(0, 200)));
  await browser.close();
  process.exit(1);
}

console.log("\n✓ Hermes backend is engaged end-to-end.");
console.log(`  API calls observed: ${apiCalls.length}`);
apiCalls.forEach((c) => console.log(`    ${c.method} ${c.url}`));

await browser.close();
process.exit(0);
