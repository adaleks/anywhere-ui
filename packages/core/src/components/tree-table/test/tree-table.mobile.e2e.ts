import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

/** Five levels deep, with a long name at the bottom. */
const deep = (level: number): any =>
  level === 5
    ? { key: "leaf", data: { name: "quarterly-financial-report-final-v2.xlsx", owner: "Margaret" } }
    : { key: `level${level}`, data: { name: `Folder level ${level}`, owner: "Ada" }, children: [deep(level + 1)] };

const NODES = [
  deep(1),
  { key: "docs", data: { name: "Documents", owner: "Grace" }, children: [{ key: "cv", data: { name: "CV.pdf", owner: "Grace" } }] },
  {
    key: "locked",
    data: { name: "Locked", owner: "Ken" },
    disabled: true,
    children: [{ key: "secret", data: { name: "secret.txt", owner: "Ken" } }],
  },
];

const COLUMNS = [
  { field: "name", header: "Name" },
  { field: "owner", header: "Owner" },
];

const setup = async (page: Page, props: Record<string, unknown> = {}, attributes = "") => {
  await setMobileContent(page, `<div style="padding:0.5rem"><any-tree-table id="table" ${attributes}></any-tree-table></div>`);
  await page.evaluate(
    ({ nodes, columns, props }) => {
      const table = document.querySelector("#table") as any;
      Object.assign(table, { value: nodes, columns, selectionMode: "single", ...props });
      (window as any).events = [];
      table.addEventListener("aOnNodeToggle", (event: CustomEvent) =>
        (window as any).events.push(`toggle:${event.detail.node.key}:${event.detail.expanded}`)
      );
      table.addEventListener("selectedKeysChange", (event: CustomEvent) =>
        (window as any).events.push(`select:${[...event.detail.keys].sort().join(",")}`)
      );
    },
    { nodes: NODES, columns: COLUMNS, props }
  );
  await expect(page.locator("#table")).toHaveClass(/hydrated/);
  await expect(row(page, "docs")).toBeVisible();
};

const row = (page: Page, key: string) => page.locator(`#table .any-tree-table-row[data-key="${key}"]`);
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);

test.describe("any-tree-table mobile", () => {
  test("touch-sized rows and toggles with larger text", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#table")).toBe("mobile");
    expect((await row(page, "docs").boundingBox()).height).toBeGreaterThanOrEqual(44);
    const toggle = await row(page, "docs").locator(".any-tree-table-toggler").boundingBox();
    expect(toggle.height).toBeGreaterThanOrEqual(44);
    expect(toggle.width).toBeGreaterThanOrEqual(44);
    const fontSize = await page.locator("#table table").evaluate((element) => getComputedStyle(element).fontSize);
    expect(fontSize).toBe("16px");
  });

  test("taps expand a row and select a row", async ({ page }) => {
    await setup(page);
    await row(page, "docs").locator(".any-tree-table-toggler").tap();
    await expect(row(page, "cv")).toBeVisible();
    await row(page, "cv").locator(".any-tree-table-cell").last().tap();
    await expect(row(page, "cv")).toHaveAttribute("aria-selected", "true");
    expect(await events(page)).toEqual(["toggle:docs:true", "select:cv"]);
  });

  test("checkboxes follow the table into mobile mode", async ({ page }) => {
    await setup(page, { selectionMode: "checkbox", expandedKeys: ["docs"] });
    const checkbox = row(page, "docs").locator("any-checkbox");
    await expect(checkbox).toHaveAttribute("data-any-device-mode", "mobile");
    const box = await checkbox.locator(".any-checkbox-box, .any-checkbox").first().boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(24);
    await checkbox.tap();
    expect(await events(page)).toEqual(["select:cv,docs"]);
  });

  test("deep levels fit 320px with the compact indentation", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, { expandedKeys: ["level1", "level2", "level3", "level4"] });
    const leaf = row(page, "leaf");
    await expect(leaf).toBeVisible();
    const content = await leaf.locator(".any-tree-table-cell-content").first().boundingBox();
    expect(content.width).toBeGreaterThan(60);
    // no column breaks a word: the table scrolls inside its container instead
    const ownerLines = await leaf
      .locator(".any-tree-table-cell")
      .last()
      .locator(".any-tree-table-cell-content")
      .evaluate((element) => element.getClientRects().length);
    expect(ownerLines).toBe(1);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("disabled rows and a disabled table ignore taps", async ({ page }) => {
    await setup(page);
    await row(page, "locked").locator(".any-tree-table-cell").last().tap();
    await expect(row(page, "locked")).not.toHaveAttribute("aria-selected", /.*/);
    expect(await events(page)).toEqual([]);
    await row(page, "locked").locator(".any-tree-table-toggler").tap();
    expect(await events(page)).toEqual(["toggle:locked:true"]);

    await page.evaluate(() => ((document.querySelector("#table") as any).disabled = true));
    await row(page, "docs").locator(".any-tree-table-toggler").tap({ force: true });
    await row(page, "docs").locator(".any-tree-table-cell").last().tap({ force: true });
    expect(await events(page)).toEqual(["toggle:locked:true"]);
  });

  test("keyboard: the arrow keys work as on the desktop", async ({ page }) => {
    await setup(page);
    await row(page, "docs").focus();
    await page.keyboard.press("ArrowRight");
    await expect(row(page, "cv")).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "cv")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(row(page, "cv")).toHaveAttribute("aria-selected", "true");
  });

  test("no hover state after a tap", async ({ page }) => {
    await setup(page);
    const target = row(page, "docs");
    await target.locator(".any-tree-table-cell").last().tap();
    await target.locator(".any-tree-table-cell").last().tap();
    // unselected again: no selection colour, and no hover background left behind
    await expect
      .poll(() => target.evaluate((element) => getComputedStyle(element).backgroundColor))
      .toBe("rgba(0, 0, 0, 0)");
  });

  test("desktop deviceMode keeps the compact rows", async ({ page }) => {
    await setup(page, {}, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#table")).toBe("desktop");
    expect((await row(page, "docs").boundingBox()).height).toBeLessThan(44);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, {}, "unstyled");
    expect((await row(page, "docs").boundingBox()).height).toBeLessThan(44);
  });
});
