import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, settledBox, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const ITEMS = [
  {
    label: "File",
    items: [{ label: "New" }, { label: "Open" }, { label: "Export", items: [{ label: "PDF" }] }],
  },
  { label: "Edit", items: [{ label: "Undo" }, { label: "Paste", disabled: true }] },
  { label: "Help" },
];

const setup = async (page: Page, attributes = 'header="Editor menu"') => {
  await setMobileContent(
    page,
    `<header style="display:flex;justify-content:space-between;align-items:center">
       <strong>Editor</strong>
       <any-menubar id="bar" ${attributes}></any-menubar>
     </header>`
  );
  await expect(page.locator("#bar")).toHaveClass(/hydrated/);
  await page.evaluate((items) => {
    const bar = document.querySelector("#bar") as any;
    bar.items = items;
    (window as any).selected = [];
    (window as any).leaked = [];
    bar.addEventListener("aOnItemSelect", (event: CustomEvent) =>
      (window as any).selected.push(event.detail.item.label)
    );
    // the inner overlay's events stay inside the menubar
    for (const name of ["aOnShow", "aOnHide", "aOnDismiss", "visibleChange"]) {
      bar.addEventListener(name, () => (window as any).leaked.push(name));
    }
  }, ITEMS);
};

const button = (page: Page) => page.locator("#bar .any-menubar-button");
const sheet = (page: Page) => page.locator("#bar .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#bar .any-overlay-sheet-root");
const item = (page: Page, label: string) =>
  page.locator("#bar button.any-menu-item:not(.any-menu-back)", { hasText: label });
const back = (page: Page) => page.locator("#bar .any-menu-back");
const selected = (page: Page) => page.evaluate(() => (window as any).selected as string[]);

/** The deepest focused element: "button", "back:<label>" or an item label. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    if (active?.classList.contains("any-menubar-button")) return "button";
    if (active?.classList.contains("any-menu-back")) return `back:${active.textContent.replace("‹", "").trim()}`;
    return active?.textContent?.replace("›", "").trim() ?? null;
  });

const open = async (page: Page) => {
  await button(page).tap();
  await expect(sheet(page)).toBeVisible();
  // let the slide-up animation finish
  await page.waitForTimeout(400);
};

test.describe("any-menubar mobile", () => {
  test("collapses behind a touch-sized menu button", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#bar")).toBe("mobile");
    await expect(page.locator("#bar .any-menu-horizontal")).toHaveCount(0);
    await expect(button(page)).toBeVisible();
    await expect(button(page)).toHaveAttribute("aria-label", "Editor menu");
    await expect(button(page)).toHaveAttribute("aria-haspopup", "dialog");
    await expect(button(page)).toHaveAttribute("aria-expanded", "false");
    const box = await button(page).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("the button opens the items in a sheet; a command closes it", async ({ page }) => {
    await setup(page);
    await open(page);
    await expect(button(page)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#bar .any-overlay-sheet-title")).toHaveText("Editor menu");
    await expect(page.locator("#bar .any-overlay-sheet-close")).toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    // the first item takes the focus
    await expect.poll(() => focused(page)).toBe("File");

    await item(page, "File").tap();
    await expect(back(page)).toHaveText(/File/);
    await item(page, "Export").tap();
    await item(page, "PDF").tap();
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await selected(page)).toEqual(["PDF"]);
    await expect(button(page)).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => (window as any).leaked)).toEqual([]);
  });

  test("a swipe down, the close button, the backdrop and Escape close it; it reopens at the root", async ({ page }) => {
    await setup(page);
    await open(page);
    await item(page, "File").tap();
    await expect(back(page)).toHaveText(/File/);
    const handle = await settledBox(page.locator("#bar .any-overlay-sheet-handle"));
    await touchDrag(
      page,
      { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 },
      { x: handle.x + handle.width / 2, y: handle.y + 400 },
      { steps: 10, whileDown: () => page.waitForTimeout(200) }
    );
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect.poll(() => focused(page)).toBe("button");

    // the drill-down starts over at the root items
    await open(page);
    await expect(back(page)).toHaveCount(0);
    await expect(item(page, "Help")).toBeVisible();
    await page.locator("#bar .any-overlay-sheet-close").tap();
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.locator("#bar .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await selected(page)).toEqual([]);
    expect(await page.evaluate(() => (window as any).leaked)).toEqual([]);
  });

  test("keyboard: the button opens the sheet and the items are reachable", async ({ page }) => {
    await setup(page);
    await button(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("File");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => focused(page)).toBe("Edit");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focused(page)).toBe("Undo");
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => focused(page)).toBe("Edit");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await selected(page)).toEqual(["Help"]);
    await expect.poll(() => focused(page)).toBe("button");
  });

  test("a disabled item does nothing", async ({ page }) => {
    await setup(page);
    await open(page);
    await item(page, "Edit").tap();
    await expect(item(page, "Paste")).toBeDisabled();
    await item(page, "Paste").tap({ force: true });
    await page.waitForTimeout(200);
    expect(await selected(page)).toEqual([]);
    await expect(sheet(page)).toBeVisible();
  });

  test("switching the device mode moves between the bar and the menu button", async ({ page }) => {
    await setup(page);
    await open(page);
    // The removed sheet still finishes closing after the switch (aOnHide):
    // record it, so the submenu below is checked after that moment too.
    await page.evaluate(() => {
      const sheet = document.querySelector("#bar").shadowRoot.querySelector("any-overlay");
      sheet.addEventListener("aOnHide", () => ((window as any).sheetHidden = true));
    });
    await page.evaluate(() => ((document.querySelector("#bar") as any).deviceMode = "desktop"));
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect(button(page)).toHaveCount(0);
    await expect(page.locator("#bar .any-menu-horizontal")).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await item(page, "File").tap();
    await expect(page.locator("#bar .any-menu-submenu")).toBeVisible();
    await page.waitForFunction(() => (window as any).sheetHidden === true);
    await expect(page.locator("#bar .any-menu-submenu")).toBeVisible();

    await page.evaluate(() => ((document.querySelector("#bar") as any).deviceMode = "mobile"));
    await expect(button(page)).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    await open(page);
    await expect(back(page)).toHaveCount(0);
  });

  test("ariaLabel names the button and the sheet without a header", async ({ page }) => {
    await setup(page, 'aria-label="Main navigation"');
    await expect(button(page)).toHaveAttribute("aria-label", "Main navigation");
    await open(page);
    await expect(page.locator("#bar .any-overlay-sheet-title")).toHaveText("Main navigation");
  });

  test("without a header or ariaLabel the button and the sheet are named Menu", async ({ page }) => {
    await setup(page, "");
    await expect(button(page)).toHaveAttribute("aria-label", "Menu");
    await open(page);
    await expect(page.locator("#bar .any-overlay-sheet-title")).toHaveText("Menu");
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, 'header="Editor menu" unstyled');
    const minHeight = await button(page).evaluate((element) => getComputedStyle(element).minHeight);
    expect(minHeight).not.toBe("44px");
    await open(page);
    const background = await sheet(page).evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(background).toBe("rgba(0, 0, 0, 0)");
  });

  test("320px: the bar and the open sheet fit without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    await open(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await sheet(page).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});
