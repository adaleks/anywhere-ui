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
  const coverage = await page.evaluate(() => {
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
    return [...document.querySelectorAll(".pt-demo__section")]
      .map((button) => button.getAttribute("data-section"))
      .filter((section) => mock
        ? !preview.querySelector(`[data-pt-section="${section}"]`)
        : !find(preview, section));
  });
  if (coverage.length) {
    problems.push(`${component.name}: sections without a specific part (${coverage.join(", ")})`);
  }  const sections = page.locator(".pt-demo__section");
  const sectionCount = await sections.count();
  for (let index = 0; index < sectionCount; index++) {
    await sections.nth(index).hover();
    await page.waitForTimeout(40);
    const sectionName = await sections.nth(index).getAttribute("data-section");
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
      problems.push(`${component.name}: PT section ${sectionName} is not highlighted on hover`);
    } else if (!highlight.visible) {
      problems.push(`${component.name}: PT section ${sectionName} is not visible (${highlight.reason})`);
    } else if (!highlight.framed) {
      problems.push(`${component.name}: PT section ${sectionName} has no highlight box around it`);
    }
  }
}

await browser.close();
if (problems.length) {
  console.error(`[pt-preview] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[pt-preview] OK: ${COMPONENTS.length} component pages`);
