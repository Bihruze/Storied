// Runtime audit: navigate every route in headless Chromium and report any
// console errors / warnings / page errors. Run with `node scripts/audit-runtime.mjs`.

import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ROUTES = [
  "/library",
  "/reading/sherlock-bohemia/1",
  "/reading/sherlock-bohemia/2",
  "/reading/sherlock-bohemia/3",
  "/reading/sherlock-bohemia/4",
  "/lexicon",
  "/speaking",
  "/journal",
  "/sanctuary",
];

const issues = [];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
});

for (const route of ROUTES) {
  const page = await context.newPage();
  const localIssues = [];
  page.on("pageerror", (err) =>
    localIssues.push({ kind: "pageerror", text: err.message }),
  );
  page.on("console", (msg) => {
    const t = msg.type();
    if (t === "error" || t === "warning") {
      localIssues.push({ kind: t, text: msg.text() });
    }
  });
  try {
    await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(800); // let post-hydration effects settle
  } catch (e) {
    localIssues.push({ kind: "nav", text: e.message });
  }
  if (localIssues.length) {
    issues.push({ route, items: localIssues });
  }
  await page.close();
}

await browser.close();

if (issues.length === 0) {
  console.log("✓ no runtime errors or warnings on any route");
  process.exit(0);
}

console.log(`✗ ${issues.length} routes with issues`);
for (const r of issues) {
  console.log(`\n[${r.route}]`);
  for (const it of r.items) {
    console.log(`  ${it.kind}: ${it.text.slice(0, 1200)}`);
  }
}
process.exit(1);
