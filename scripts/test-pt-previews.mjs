import { chromium } from "playwright";
import { COMPONENTS } from "../packages/core/src/app/data/components-meta.js";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const problems = [];

for (const component of COMPONENTS) {
  await page.goto(`http://127.0.0.1:3333/#${component.path}`, {
    waitUntil: "networkidle",
    timeout: 30000,
  });
  await page.locator(".doc-hero h1").waitFor({ state: "visible", timeout: 10000 });
  const tab = page.getByRole("button", { name: /pass through/i }).first();
  if (!(await tab.count())) continue;
  await tab.click();
  await page.locator(".pt-reference").waitFor({ state: "visible", timeout: 10000 });
  await page.waitForTimeout(600);
  const state = await page.evaluate(() => {
    const preview = document.querySelector(".pt-demo__preview");
    const rows = document.querySelectorAll(".pt-reference__table tbody tr").length;
    return {
      html: preview?.innerHTML.trim().length ?? 0,
      height: preview?.getBoundingClientRect().height ?? 0,
      rows,
    };
  });
  if (state.html < 20 || state.height < 10 || state.rows === 0) {
    problems.push(`${component.name}: blank PT preview (${JSON.stringify(state)})`);
  }
  if (component.name === "DatePicker") {
    const open = await page.evaluate(() => {
      const host = document.querySelector(".pt-demo__preview any-date-picker");
      const panel = host?.shadowRoot?.querySelector(".any-date-picker-panel");
      return !!panel && panel.getBoundingClientRect().height > 10;
    });
    if (!open) problems.push("DatePicker: PT calendar is not open by default");
  }
}

await browser.close();
if (problems.length) {
  console.error(`[pt-preview] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt-preview] OK: ${COMPONENTS.length} component pages`);
