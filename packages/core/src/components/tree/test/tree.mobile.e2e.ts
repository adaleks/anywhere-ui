import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

/** Six levels deep, with a long label at the bottom. */
const deep = (level: number): any =>
  level === 6
    ? { key: "leaf", label: "quarterly-financial-report-final-v2.xlsx", leaf: true }
    : { key: `level${level}`, label: `Folder level ${level}`, children: [deep(level + 1)] };

const NODES = [
  deep(1),
  { key: "docs", label: "Documents", children: [{ key: "cv", label: "CV.pdf" }] },
  { key: "locked", label: "Locked", disabled: true, children: [{ key: "secret", label: "secret.txt" }] },
];

const setup = async (page: Page, props: Record<string, unknown> = {}, attributes = "") => {
  await setMobileContent(page, `<div style="padding:0.5rem"><any-tree id="tree" ${attributes}></any-tree></div>`);
  await page.evaluate(
    ({ nodes, props }) => {
      const tree = document.querySelector("#tree") as any;
      Object.assign(tree, { nodes, selectionMode: "single", ...props });
      (window as any).events = [];
      tree.addEventListener("aOnNodeToggle", (event: CustomEvent) =>
        (window as any).events.push(`expand:${event.detail.node.key}:${event.detail.expanded}`)
      );
      tree.addEventListener("treeSelectionChange", (event: CustomEvent) =>
        (window as any).events.push(`select:${event.detail.keys.join(",")}`)
      );
    },
    { nodes: NODES, props }
  );
  await expect(page.locator("#tree")).toHaveClass(/hydrated/);
  await expect(page.locator("#tree .any-tree-label", { hasText: "Documents" })).toBeVisible();
};

const row = (page: Page, label: string) =>
  page.locator("#tree .any-tree-node-content", { has: page.locator(".any-tree-label", { hasText: label }) }).first();
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);

test.describe("any-tree mobile", () => {
  test("touch-sized rows and toggles with larger text", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#tree")).toBe("mobile");
    const content = await row(page, "Documents").boundingBox();
    expect(content.height).toBeGreaterThanOrEqual(44);
    const toggle = await row(page, "Documents").locator(".any-tree-toggle").boundingBox();
    expect(toggle.height).toBeGreaterThanOrEqual(44);
    expect(toggle.width).toBeGreaterThanOrEqual(32);
    const fontSize = await row(page, "Documents")
      .locator(".any-tree-label")
      .evaluate((element) => getComputedStyle(element).fontSize);
    expect(fontSize).toBe("16px");
  });

  test("taps expand a node and select a label", async ({ page }) => {
    await setup(page);
    await row(page, "Documents").locator(".any-tree-toggle").tap();
    await expect(row(page, "CV.pdf")).toBeVisible();
    await row(page, "CV.pdf").locator(".any-tree-label").tap();
    await expect(row(page, "CV.pdf")).toHaveClass(/any-tree-node-selected/);
    expect(await events(page)).toEqual(["expand:docs:true", "select:cv"]);
  });

  test("checkboxes follow the tree into mobile mode", async ({ page }) => {
    await setup(page, { checkbox: true, selectionMode: "multiple" });
    const checkbox = row(page, "Documents").locator("any-checkbox");
    await expect(checkbox).toHaveAttribute("data-any-device-mode", "mobile");
    const box = await checkbox.locator(".any-checkbox-box, .any-checkbox").first().boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(24);
    await checkbox.tap();
    expect(await events(page)).toEqual(["select:docs"]);
  });

  test("deep levels fit 320px with the compact indentation", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, { expandedKeys: ["level1", "level2", "level3", "level4", "level5"] });
    const leaf = row(page, "quarterly-financial-report-final-v2.xlsx");
    await expect(leaf).toBeVisible();
    const label = await leaf.locator(".any-tree-label").boundingBox();
    expect(label.x + label.width).toBeLessThanOrEqual(320);
    expect(label.width).toBeGreaterThan(120);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("disabled nodes and a disabled tree ignore taps", async ({ page }) => {
    await setup(page);
    await row(page, "Locked").locator(".any-tree-label").tap({ force: true });
    await row(page, "Locked").locator(".any-tree-toggle").tap({ force: true });
    expect(await events(page)).toEqual([]);

    await page.evaluate(() => ((document.querySelector("#tree") as any).disabled = true));
    await row(page, "Documents").locator(".any-tree-toggle").tap({ force: true });
    await row(page, "Documents").locator(".any-tree-label").tap({ force: true });
    expect(await events(page)).toEqual([]);
  });

  test("keyboard: Tab reaches the toggle and Enter expands", async ({ page }) => {
    await setup(page);
    await row(page, "Documents").locator(".any-tree-toggle").focus();
    await page.keyboard.press("Enter");
    await expect(row(page, "CV.pdf")).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(row(page, "Documents")).toHaveClass(/any-tree-node-selected/);
  });

  test("no hover state after a tap", async ({ page }) => {
    await setup(page);
    const target = row(page, "Documents");
    await target.locator(".any-tree-label").tap();
    await target.locator(".any-tree-label").tap();
    // unselected again: no selection colour, and no hover background left behind
    await expect
      .poll(() => target.evaluate((element) => getComputedStyle(element).backgroundColor))
      .toBe("rgba(0, 0, 0, 0)");
  });

  test("desktop deviceMode keeps the compact rows", async ({ page }) => {
    await setup(page, {}, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#tree")).toBe("desktop");
    expect((await row(page, "Documents").boundingBox()).height).toBeLessThan(44);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, {}, "unstyled");
    expect((await row(page, "Documents").boundingBox()).height).toBeLessThan(44);
  });
});
