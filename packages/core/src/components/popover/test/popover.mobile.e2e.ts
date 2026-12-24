import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = 'header="Share"') => {
  await setMobileContent(
    page,
    `<any-popover id="popover" ${attributes}>
       <button id="trigger" slot="trigger" type="button">Share</button>
       <any-input-text id="link" value="https://example.com"></any-input-text>
       <any-button id="copy" label="Copy link"></any-button>
     </any-popover>`
  );
  await expect(page.locator("#popover")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const popover = document.querySelector("#popover") as any;
    (window as any).events = [];
    for (const name of ["visibleChange", "aOnShow", "aOnHide", "aOnDismiss"]) {
      popover.addEventListener(name, (event: CustomEvent) =>
        (window as any).events.push(`${name}:${JSON.stringify(event.detail ?? null)}`)
      );
    }
  });
};

const sheet = (page: Page) => page.locator("#popover .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#popover .any-overlay-sheet-root");
const anchoredPanel = (page: Page) => page.locator("#popover .any-popover");
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);
const isVisible = (page: Page) =>
  page.evaluate(() => (document.querySelector("#popover") as any).visible as boolean);
const focusIsOnTrigger = (page: Page) =>
  page.evaluate(() => document.activeElement === document.querySelector("#trigger"));

const open = async (page: Page) => {
  await page.locator("#trigger").tap();
  await expect(sheet(page)).toBeVisible();
  // let the slide-up animation finish
  await page.waitForTimeout(400);
};

test.describe("any-popover mobile", () => {
  test("opens the content in a bottom sheet with the header, a close button and a backdrop", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#popover")).toBe("mobile");
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "false");
    await open(page);
    await expect(anchoredPanel(page)).toHaveCount(0);
    await expect(page.locator("#popover .any-overlay-sheet-title")).toHaveText("Share");
    await expect(page.locator("#popover .any-overlay-sheet-handle")).toBeVisible();
    await expect(page.locator("#popover .any-overlay-sheet-close")).toBeVisible();
    await expect(page.locator("#popover .any-overlay-backdrop")).toBeVisible();
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    await expect(page.locator("#copy")).toBeVisible();
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "true");
    const viewport = page.viewportSize();
    await expect
      .poll(async () => {
        const rect = await sheet(page).boundingBox();
        return rect && Math.round(rect.y + rect.height);
      })
      .toBe(viewport.height);
    const log = await events(page);
    expect(log).toContain("visibleChange:true");
    expect(log).toContain("aOnShow:null");
  });

  test("a swipe down, the close button, the backdrop and Escape close it", async ({ page }) => {
    await setup(page);
    await open(page);
    const handle = await page.locator("#popover .any-overlay-sheet-handle").boundingBox();
    await touchDrag(
      page,
      { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 },
      { x: handle.x + handle.width / 2, y: handle.y + 300 },
      { steps: 10, whileDown: () => page.waitForTimeout(200) }
    );
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await isVisible(page)).toBe(false);
    await expect.poll(() => focusIsOnTrigger(page)).toBe(true);
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "false");

    await open(page);
    await page.locator("#popover .any-overlay-sheet-close").tap();
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.locator("#popover .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expect(sheetRoot(page)).toHaveCount(0);

    await open(page);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);

    // one visibleChange per close; the inner overlay's events stay inside
    const log = await events(page);
    expect(log.filter((entry) => entry === "visibleChange:false")).toHaveLength(4);
    expect(log.filter((entry) => entry === "aOnHide:null")).toHaveLength(4);
    expect(log.some((entry) => entry.startsWith("aOnDismiss"))).toBe(false);
  });

  test("the slotted content keeps its focus order and the keyboard opens it", async ({ page }) => {
    await setup(page);
    await page.locator("#trigger").focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
    // Tab walks the slotted content in document order, trapped in the sheet
    const order: string[] = [];
    for (let index = 0; index < 4; index++) {
      await page.keyboard.press("Tab");
      order.push(
        // the focused light DOM element (a slotted control), or the close
        // button inside the popover's own shadow root
        await page.evaluate(() => {
          const active = document.activeElement as HTMLElement;
          if (active?.id !== "popover") {
            // InputText renders its input in its light DOM
            return (active?.closest("#link, #copy") as HTMLElement)?.id ?? active?.tagName;
          }
          let inner = active.shadowRoot?.activeElement as HTMLElement;
          while (inner?.shadowRoot?.activeElement) inner = inner.shadowRoot.activeElement as HTMLElement;
          return inner?.classList.contains("any-overlay-sheet-close") ? "close" : "popover";
        })
      );
    }
    // close button, then the slotted content in order, then around again
    expect(order).toEqual(["close", "link", "copy", "close"]);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect.poll(() => focusIsOnTrigger(page)).toBe(true);
  });

  test("show(), close() and toggle() drive the sheet", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => (document.querySelector("#popover") as any).show());
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => (document.querySelector("#popover") as any).close());
    await expect(sheetRoot(page)).toHaveCount(0);
    await page.evaluate(() => (document.querySelector("#popover") as any).toggle());
    await expect(sheet(page)).toBeVisible();
    expect(await isVisible(page)).toBe(true);
  });

  test("dismissable=false and closeOnEscape=false keep the sheet open", async ({ page }) => {
    await setup(page, 'header="Share" dismissable="false" close-on-escape="false"');
    await open(page);
    await page.locator("#popover .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    expect(await isVisible(page)).toBe(true);
    await expect(sheet(page)).toBeVisible();
    // the close button still closes it
    await page.locator("#popover .any-overlay-sheet-close").tap();
    await expect(sheetRoot(page)).toHaveCount(0);
  });

  test("an open popover moves between the sheet and the anchored panel with the device mode", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.evaluate(() => ((document.querySelector("#popover") as any).deviceMode = "desktop"));
    await expect(anchoredPanel(page)).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await page.keyboard.press("Escape");
    await expect(anchoredPanel(page)).toBeHidden();
    expect(await isVisible(page)).toBe(false);
    await page.evaluate(() => ((document.querySelector("#popover") as any).deviceMode = "mobile"));
    await open(page);
    await expect(anchoredPanel(page)).toHaveCount(0);
  });

  test("ariaLabel titles the sheet without a header", async ({ page }) => {
    await setup(page, 'aria-label="Share options"');
    await open(page);
    await expect(page.locator("#popover .any-overlay-sheet-title")).toHaveText("Share options");
  });

  test("unstyled drops the mobile styles of the sheet", async ({ page }) => {
    await setup(page, 'header="Share" unstyled');
    await open(page);
    const styles = await sheet(page).evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      radius: getComputedStyle(element).borderTopLeftRadius,
    }));
    expect(styles.background).toBe("rgba(0, 0, 0, 0)");
    expect(styles.radius).toBe("0px");
    const padding = await page
      .locator("#popover .any-popover-sheet-content")
      .evaluate((element) => getComputedStyle(element).paddingLeft);
    expect(padding).toBe("0px");
  });

  test("320px: the sheet fits without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await open(page);
    const rect = await sheet(page).boundingBox();
    expect(Math.round(rect.width)).toBeLessThanOrEqual(320);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
