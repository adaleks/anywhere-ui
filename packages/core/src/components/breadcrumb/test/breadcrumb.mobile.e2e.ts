import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";
import { mockIconifyApi } from "../../../utils/test/iconify";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const ITEMS = [
  { label: "Home", url: "#home" },
  { label: "Electronics", url: "#electronics" },
  { label: "Computers", url: "#computers" },
  { label: "Laptops", url: "#laptops", disabled: true },
  { label: "ThinkPad X1 Carbon Gen 13 Aura Edition with a very long name" },
];

const setup = async (page: Page, attributes = "", items: any[] = ITEMS, prevent = false) => {
  await setMobileContent(page, `<div style="padding:0.5rem"><any-breadcrumb id="trail" ${attributes}></any-breadcrumb></div>`);
  await page.evaluate(
    ({ items, prevent }) => {
      const trail = document.querySelector("#trail") as any;
      (window as any).selected = [];
      trail.addEventListener("aOnItemSelect", (event: CustomEvent) => {
        (window as any).selected.push(event.detail.item.label);
        if (prevent) event.detail.originalEvent.preventDefault();
      });
      trail.items = items;
    },
    { items, prevent }
  );
  await expect(page.locator("#trail")).toHaveClass(/hydrated/);
  await expect(page.locator("#trail .any-breadcrumb-item").first()).toBeVisible();
};

const overflow = (page: Page) => page.locator("#trail .any-breadcrumb-overflow");
const sheet = (page: Page) => page.locator("#trail any-overlay .any-overlay-sheet");
const sheetItem = (page: Page, label: string) =>
  page.locator("#trail any-overlay any-menu button.any-menu-item", { hasText: label });
const selected = (page: Page) => page.evaluate(() => (window as any).selected as string[]);

/** The deepest focused element's text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    return active?.getAttribute("aria-label") || active?.textContent?.trim() || null;
  });

test.describe("any-breadcrumb mobile", () => {
  test("one line: the first item, an overflow button and the current page", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#trail")).toBe("mobile");
    await expect(page.locator("#trail .any-breadcrumb-label")).toHaveText([
      "Home",
      "ThinkPad X1 Carbon Gen 13 Aura Edition with a very long name",
    ]);
    await expect(overflow(page)).toHaveAttribute("aria-label", "More pages");
    await expect(overflow(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator('#trail [aria-current="page"]')).toHaveCount(1);

    // touch-sized links and button, on one line
    for (const target of [page.locator("#trail .any-breadcrumb-link").first(), overflow(page)]) {
      const box = await target.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect((await overflow(page).boundingBox()).width).toBeGreaterThanOrEqual(44);
    const tops = await page
      .locator("#trail .any-breadcrumb-item")
      .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);

    // the long current page is truncated, not wrapped
    const truncated = await page
      .locator('#trail [aria-current="page"] .any-breadcrumb-label')
      .evaluate((label) => label.scrollWidth > label.clientWidth && getComputedStyle(label).textOverflow === "ellipsis");
    expect(truncated).toBe(true);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("the overflow button lists the middle items in a sheet", async ({ page }) => {
    await setup(page);
    await overflow(page).tap();
    await expect(sheet(page)).toBeVisible();
    await expect(overflow(page)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#trail any-overlay .any-overlay-sheet-title")).toHaveText("More pages");
    await expect(page.locator("#trail any-overlay any-menu button.any-menu-item")).toHaveText([
      "Electronics",
      "Computers",
      "Laptops",
    ]);
    // focus moves into the sheet
    await expect.poll(() => focused(page)).toBe("Electronics");
    // a disabled item stays disabled
    await expect(sheetItem(page, "Laptops")).toBeDisabled();
  });

  test("Iconify icons render in the trail and in the sheet's menu", async ({ page }) => {
    await mockIconifyApi(page);
    await setup(page, "", ITEMS.map((item, index) => ({ ...item, icon: index === 2 ? "fa-solid:desktop" : "fa-solid:home" })));
    await expect(page.locator('#trail .any-breadcrumb-icon svg path[data-icon-name="home"]').first()).toBeVisible();
    await overflow(page).tap();
    await expect(sheet(page)).toBeVisible();
    // the hidden items keep their icons in the sheet (any-menu renders them)
    await expect(page.locator('#trail any-overlay any-menu .any-menu-icon svg path[data-icon-name="desktop"]')).toHaveCount(1);
    await expect(page.locator("#trail any-overlay any-menu .any-menu-icon svg").first()).toBeVisible();
  });

  test("a page picked in the sheet is selected and followed like a link", async ({ page }) => {
    await setup(page);
    await overflow(page).tap();
    await expect(sheet(page)).toBeVisible();
    await sheetItem(page, "Computers").tap();
    await expect(sheet(page)).toBeHidden();
    expect(await selected(page)).toEqual(["Computers"]);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#computers");
  });

  test("a listener keeps the page with originalEvent.preventDefault()", async ({ page }) => {
    await setup(page, "", ITEMS, true);
    await overflow(page).tap();
    await sheetItem(page, "Electronics").tap();
    await expect(sheet(page)).toBeHidden();
    expect(await selected(page)).toEqual(["Electronics"]);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => location.hash)).toBe("");
  });

  test("Escape closes the sheet and the focus returns to the overflow button", async ({ page }) => {
    await setup(page);
    await overflow(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Electronics");
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await expect(overflow(page)).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => focused(page)).toBe("More pages");
    expect(await selected(page)).toEqual([]);
  });

  test("three items or fewer stay uncollapsed", async ({ page }) => {
    await setup(page, "", ITEMS.slice(2));
    await expect(overflow(page)).toHaveCount(0);
    await expect(page.locator("#trail .any-breadcrumb-label")).toHaveCount(3);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("switching the device mode shows the whole trail on desktop", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#trail") as any).deviceMode = "desktop"));
    await expect.poll(() => deviceModeOf(page, "#trail")).toBe("desktop");
    await expect(overflow(page)).toHaveCount(0);
    await expect(page.locator("#trail .any-breadcrumb-label")).toHaveCount(5);
    await page.evaluate(() => ((document.querySelector("#trail") as any).deviceMode = "mobile"));
    await expect(overflow(page)).toBeVisible();
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, "unstyled");
    await expect(overflow(page)).toBeVisible();
    const minHeight = await page
      .locator("#trail .any-breadcrumb-link")
      .first()
      .evaluate((link) => getComputedStyle(link).minHeight);
    expect(minHeight).not.toBe("44px");
  });

  test("320px: the trail fits on one line without page scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await page.locator("#trail .any-breadcrumb-list").boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(box.height).toBeLessThan(60);
  });
});
