import { chromium } from "playwright";
import { COMPONENTS } from "../packages/core/src/app/data/components-meta.js";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const problems = [];
const WIDE = new Set(["Accordion", "TabView", "DataTable", "Tree", "Paginator", "ProgressBar", "Skeleton", "InputTextarea", "VirtualScroller"]);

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
      const panel = document.querySelector('.pt-demo__preview [data-pt-section="panel"]');
      return !!panel && panel.getBoundingClientRect().height > 10;
    });
    if (!open) problems.push("DatePicker: PT calendar panel is not visible");
  }

  if (WIDE.has(component.name)) {
    const widths = await page.evaluate(() => {
      const preview = document.querySelector(".pt-demo__preview");
      const child = preview?.firstElementChild;
      return {
        preview: preview?.getBoundingClientRect().width ?? 0,
        child: child?.getBoundingClientRect().width ?? 0,
      };
    });
    if (!widths.preview || widths.child < widths.preview * 0.8) {
      problems.push(`${component.name}: PT preview is too narrow (${JSON.stringify(widths)})`);
    }
  }
  await checkSections(component.name);
}

// The sheet sections (MOBILE_SHEET_SECTIONS) are previewed on the Mobile Mode page.
await page.goto("http://127.0.0.1:3333/#/mobile", { waitUntil: "networkidle", timeout: 30000 });
await page.locator("#sheet-pt .pt-demo").waitFor({ state: "visible", timeout: 10000 });
await page.locator("#sheet-pt .pt-demo").scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
await checkSections("Mobile Mode sheet");

/**
 * Checks the PT preview on the current page: every section has a specific,
 * visible, framed part. Mobile-only sections (mobile: true) are checked in the
 * mobile view of the anatomy mock, reached through its Desktop/Mobile switch.
 */
async function checkSections(name) {
  // Mobile-only sections (mobile: true) are drawn by the mobile view of the anatomy mock,
  // reached through the preview's Desktop/Mobile switch; the rest by the desktop view.
  const mobileSections = new Set(
    await page.evaluate(() =>
      (document.querySelector("app-pt-demo")?.sections ?? [])
        .filter((section) => section.mobile)
        .map((section) => section.name)
    )
  );
  const views = [["desktop", (name) => !mobileSections.has(name)]];
  if (mobileSections.size) {
    const toggle = page.locator('.pt-demo [data-pt-device="mobile"]');
    if (await toggle.count()) views.push(["mobile", (name) => mobileSections.has(name), toggle.first()]);
    else problems.push(`${name}: has mobile PT sections but no Desktop/Mobile switch ([data-pt-device="mobile"])`);
  }
  for (const [view, include, toggle] of views) {
  if (toggle) {
    await toggle.click();
    await page.waitForTimeout(300);
  }
  const label = view === "mobile" ? `${name} (mobile)` : name;
  const names = (await page.locator(".pt-demo__section").evaluateAll((buttons) =>
    buttons.map((button) => button.getAttribute("data-section"))
  )).filter(include);
  const coverage = await page.evaluate((wanted) => {
    const preview = document.querySelector(".pt-demo__preview");
    const mock = !!preview?.querySelector(".pt-mock");
    const find = (root, section) => {
      if (!root) return false;
      if (root.querySelector?.(`[part~="${section}"], [data-pt-section="${section}"]`)) return true;
      for (const element of root.querySelectorAll?.("*") ?? []) {
        if (element.shadowRoot && find(element.shadowRoot, section)) return true;
      }
      return false;
    };
    return wanted.filter((section) => mock
      ? !preview.querySelector(`[data-pt-section="${section}"]`)
      : !find(preview, section));
  }, names);
  if (coverage.length) {
    problems.push(`${label}: sections without a specific part (${coverage.join(", ")})`);
  }
  const sections = page.locator(".pt-demo__section");
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index++) {
    const sectionName = await sections.nth(index).getAttribute("data-section");
    if (!include(sectionName)) continue;
    await sections.nth(index).hover();
    await page.waitForTimeout(40);
    const highlight = await page.evaluate((section) => {
      const find = (root) => {
        if (!root) return null;
        const direct = root.querySelector?.("[data-pt-highlight]");
        if (direct) return direct;
        for (const element of root.querySelectorAll?.("*") ?? []) {
          if (element.shadowRoot) {
            const nested = find(element.shadowRoot);
            if (nested) return nested;
          }
        }
        return null;
      };
      const hit = find(document.querySelector(".pt-demo__preview"));
      if (!hit) return { match: false, visible: false, reason: "no highlight" };
      const style = getComputedStyle(hit);
      const rect = hit.getBoundingClientRect();
      // The highlight is a box drawn over the stage; it must be shown around
      // the part (not clipped to a single edge like an outline could be).
      const box = document.querySelector(".pt-demo__highlight");
      const boxRect = box?.getBoundingClientRect();
      const framed =
        !!box &&
        !box.hidden &&
        boxRect.width >= 8 &&
        boxRect.height >= 8 &&
        boxRect.left <= rect.left + rect.width / 2 &&
        boxRect.right >= rect.left + rect.width / 2 &&
        boxRect.top <= rect.top + rect.height / 2 &&
        boxRect.bottom >= rect.top + rect.height / 2;
      return {
        framed,
        match:
          hit.getAttribute("data-pt-highlight") === section &&
          (hit.getAttribute("data-pt-section") === section ||
            (hit.getAttribute("part") || "").split(/\s+/).includes(section)),
        visible:
          rect.width > 0 &&
          rect.height > 0 &&
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          Number(style.opacity) > 0,
        reason: `${hit.tagName} ${Math.round(rect.width)}x${Math.round(rect.height)} ${style.display}/${style.visibility}/opacity ${style.opacity}`,
      };
    }, sectionName);
    if (!highlight.match) {
      problems.push(`${label}: PT section ${sectionName} is not highlighted on hover`);
    } else if (!highlight.visible) {
      problems.push(`${label}: PT section ${sectionName} is not visible (${highlight.reason})`);
    } else if (!highlight.framed) {
      problems.push(`${label}: PT section ${sectionName} has no highlight box around it`);
    }
  }
  }
}
await browser.close();
if (problems.length) {
  console.error(`[pt-preview] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt-preview] OK: ${COMPONENTS.length} component pages and the Mobile Mode sheet`);
