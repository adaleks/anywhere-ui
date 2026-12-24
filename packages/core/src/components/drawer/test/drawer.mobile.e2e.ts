import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<button id="opener" type="button" onclick="document.querySelector('#drawer').visible = true">Open</button>
     <any-drawer id="drawer" header="Filters" ${attributes}>
       <any-button id="first" label="In stock" style-class="any-button-text"></any-button>
       <p>Pick the filters for the product list.</p>
       <div slot="footer">
         <any-button id="apply" label="Apply"></any-button>
       </div>
     </any-drawer>`
  );
  await expect(page.locator("#drawer")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const drawer = document.querySelector("#drawer") as any;
    (window as any).events = [];
    for (const name of ["visibleChange", "aOnShow", "aOnHide", "aOnDismiss"]) {
      drawer.addEventListener(name, (event: CustomEvent) =>
        (window as any).events.push(`${name}:${JSON.stringify(event.detail ?? null)}`)
      );
    }
  });
};

const panel = (page: Page) => page.locator("#drawer .any-drawer");
const sheet = (page: Page) => page.locator("#drawer .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#drawer .any-overlay-sheet-root");
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);
const isVisible = (page: Page) =>
  page.evaluate(() => (document.querySelector("#drawer") as any).visible as boolean);

const openPanel = async (page: Page) => {
  await page.locator("#opener").tap();
  await expect(panel(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(300);
};

const expectPanelClosed = async (page: Page) => {
  await expect(panel(page)).toBeHidden();
  expect(await isVisible(page)).toBe(false);
};

/** Whether the focused element is the opener button. */
const focusIsOnOpener = (page: Page) =>
  page.evaluate(() => document.activeElement === document.querySelector("#opener"));

const box = async (page: Page) => {
  const rect = await panel(page).boundingBox();
  if (!rect) throw new Error("the drawer panel is not visible");
  return rect;
};

/**
 * A slow touch swipe from a point of the panel by `dx`/`dy`, held before the
 * finger lifts (a fast flick leaves emulated Chromium in a fling that swallows
 * the next tap; the distance alone decides).
 */
const swipePanel = async (
  page: Page,
  from: { x: number; y: number },
  delta: { dx?: number; dy?: number },
  whileDown?: () => Promise<void>
) =>
  touchDrag(
    page,
    from,
    { x: from.x + (delta.dx ?? 0), y: from.y + (delta.dy ?? 0) },
    { steps: 10, whileDown: whileDown ?? (() => page.waitForTimeout(200)) }
  );

test.describe("any-drawer mobile", () => {
  test("a side drawer fits the screen, keeps the safe areas and has a touch-sized close button", async ({ page }) => {
    // wider than the phone on purpose
    await setup(page, 'position="left" size="40rem"');
    await page.evaluate(() => {
      document.documentElement.style.setProperty("--anySafeAreaTop", "24px");
      document.documentElement.style.setProperty("--anySafeAreaLeft", "12px");
    });
    await expect.poll(() => deviceModeOf(page, "#drawer")).toBe("mobile");
    await openPanel(page);
    const viewport = page.viewportSize();
    const rect = await box(page);
    expect(Math.round(rect.x)).toBe(0);
    expect(Math.round(rect.width)).toBe(viewport.width);
    expect(Math.round(rect.height)).toBe(viewport.height);
    expect(await hasHorizontalScroll(page)).toBe(false);
    const padding = await panel(page).evaluate((element) => {
      const style = getComputedStyle(element);
      return { top: style.paddingTop, left: style.paddingLeft };
    });
    expect(padding).toEqual({ top: "24px", left: "12px" });
    const close = await page.locator("#drawer .any-drawer-close").boundingBox();
    expect(close.width).toBeGreaterThanOrEqual(44);
    expect(close.height).toBeGreaterThanOrEqual(44);
    // modal: the page is locked and focus moved into the drawer
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await expect.poll(() => events(page)).toEqual(["aOnShow:null"]);
  });

  test("a swipe towards the edge closes a left or right drawer, a short one snaps back", async ({ page }) => {
    await setup(page, 'position="left"');
    await openPanel(page);
    let rect = await box(page);
    const middle = { x: rect.x + rect.width * 0.7, y: rect.y + rect.height / 2 };

    // a short swipe follows the finger, then snaps back
    await swipePanel(page, middle, { dx: -40 }, async () => {
      const moved = await box(page);
      expect(Math.round(moved.x)).toBeLessThan(-30);
      await page.waitForTimeout(200);
    });
    await expect.poll(async () => Math.round((await box(page)).x)).toBe(0);
    expect(await isVisible(page)).toBe(true);

    // a swipe away from the edge does not move it
    await swipePanel(page, middle, { dx: 60 });
    expect(Math.round((await box(page)).x)).toBe(0);

    // far enough towards the edge: it closes and focus returns
    await swipePanel(page, middle, { dx: -rect.width * 0.6 });
    await expectPanelClosed(page);
    await expect.poll(() => focusIsOnOpener(page)).toBe(true);
    // reopening starts from the edge again, not from the swiped position
    await openPanel(page);
    rect = await box(page);
    expect(Math.round(rect.x)).toBe(0);

    await page.evaluate(() => ((document.querySelector("#drawer") as any).position = "right"));
    // after its slide-in animation
    await expect
      .poll(async () => {
        const moved = await box(page);
        return Math.round(moved.x + moved.width);
      })
      .toBe(page.viewportSize().width);
    rect = await box(page);
    await swipePanel(page, { x: rect.x + rect.width * 0.3, y: rect.y + rect.height / 2 }, { dx: rect.width * 0.6 });
    await expectPanelClosed(page);
    await expect.poll(() => events(page)).toEqual([
      "aOnShow:null",
      "visibleChange:false",
      "aOnHide:null",
      "aOnShow:null",
      "visibleChange:false",
      "aOnHide:null",
    ]);
  });

  test("a vertical move scrolls the content instead of closing the drawer", async ({ page }) => {
    await setup(page, 'position="right"');
    await openPanel(page);
    const rect = await box(page);
    await swipePanel(page, { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }, { dx: 30, dy: -160 });
    await page.waitForTimeout(300);
    expect(await isVisible(page)).toBe(true);
    expect(Math.round((await box(page)).x + rect.width)).toBe(page.viewportSize().width);
  });

  test("a top drawer closes with a swipe up from its bottom grab strip, not from its content", async ({ page }) => {
    await setup(page, 'position="top"');
    await openPanel(page);
    const rect = await box(page);
    const header = await page.locator("#drawer .any-drawer-header").boundingBox();
    // the content scrolls: a swipe there does not close the drawer
    await swipePanel(page, { x: rect.x + rect.width / 2, y: header.y + header.height + 30 }, { dy: -60 });
    await page.waitForTimeout(300);
    expect(await isVisible(page)).toBe(true);
    expect(Math.round((await box(page)).y)).toBe(0);
    // the grab strip is the last 1.5rem of the panel
    const strip = { x: rect.x + rect.width / 2, y: rect.y + rect.height - 10 };
    await swipePanel(page, strip, { dy: -Math.min(strip.y - 5, rect.height * 0.6) });
    await expectPanelClosed(page);
  });

  test("closable=false keeps a side drawer open on a swipe", async ({ page }) => {
    await setup(page, 'position="left" closable="false"');
    await openPanel(page);
    const rect = await box(page);
    await swipePanel(page, { x: rect.x + rect.width * 0.7, y: rect.y + rect.height / 2 }, { dx: -rect.width * 0.6 });
    await page.waitForTimeout(300);
    expect(await isVisible(page)).toBe(true);
    expect(Math.round((await box(page)).x)).toBe(0);
    // the backdrop and Escape still close it (dismissableMask, closeOnEscape)
    await page.keyboard.press("Escape");
    await expectPanelClosed(page);
  });

  test("a bottom drawer opens the bottom sheet with the footer and closes like it", async ({ page }) => {
    await setup(page, 'position="bottom"');
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
    await expect(page.locator("#drawer .any-overlay-sheet-title")).toHaveText("Filters");
    await expect(page.locator("#drawer .any-overlay-sheet-handle")).toBeVisible();
    await expect(page.locator("#drawer .any-overlay-sheet-footer")).toBeVisible();
    await expect(page.locator("#drawer #apply")).toBeVisible();
    // the footer button sits in the pinned footer
    const footerBox = await page.locator("#drawer .any-overlay-sheet-footer").boundingBox();
    const applyBox = await page.locator("#drawer #apply").boundingBox();
    expect(applyBox.y).toBeGreaterThanOrEqual(footerBox.y - 1);
    await expect(sheet(page)).toHaveAttribute("aria-modal", "true");
    const viewport = page.viewportSize();
    await expect
      .poll(async () => {
        const rect = await sheet(page).boundingBox();
        return rect && Math.round(rect.y + rect.height);
      })
      .toBe(viewport.height);

    // swipe down on the handle
    const handle = await page.locator("#drawer .any-overlay-sheet-handle").boundingBox();
    await swipePanel(page, { x: handle.x + handle.width / 2, y: handle.y + handle.height / 2 }, { dy: 300 });
    await expect(sheetRoot(page)).toHaveCount(0);
    expect(await isVisible(page)).toBe(false);
    await expect.poll(() => focusIsOnOpener(page)).toBe(true);

    // the close button, the backdrop and Escape
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
    await page.locator("#drawer .any-overlay-sheet-close").tap();
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.locator("#opener").tap();
    await page.waitForTimeout(400);
    await page.locator("#drawer .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.locator("#opener").tap();
    await page.waitForTimeout(400);
    await page.keyboard.press("Escape");
    await expect(sheetRoot(page)).toHaveCount(0);
    // one visibleChange per close; the inner overlay's events stay inside
    const log = await events(page);
    expect(log.filter((entry) => entry === "visibleChange:false")).toHaveLength(4);
    expect(log.some((entry) => entry.startsWith("aOnDismiss"))).toBe(false);
  });

  test("a bottom drawer moves between the sheet and the panel with the device mode", async ({ page }) => {
    await setup(page, 'position="bottom"');
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => ((document.querySelector("#drawer") as any).deviceMode = "desktop"));
    await expect(panel(page)).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expectPanelClosed(page);
    // the page is unlocked again
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  });

  test("dismissableMask=false and closeOnEscape=false keep the sheet open", async ({ page }) => {
    await setup(page, 'position="bottom" dismissable-mask="false" close-on-escape="false"');
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    await page.waitForTimeout(400);
    await page.locator("#drawer .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    expect(await isVisible(page)).toBe(true);
    await expect(sheet(page)).toBeVisible();
  });

  test("unstyled drops the mobile styles of the panel and the sheet", async ({ page }) => {
    await setup(page, 'position="left" unstyled');
    await openPanel(page);
    const styles = await panel(page).evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      paddingTop: getComputedStyle(element).paddingTop,
    }));
    expect(styles.background).toBe("rgba(0, 0, 0, 0)");
    expect(styles.paddingTop).toBe("0px");
    const closeWidth = await page
      .locator("#drawer .any-drawer-close")
      .evaluate((element) => getComputedStyle(element).minWidth);
    expect(closeWidth).not.toBe("44px");
    await page.keyboard.press("Escape");
    await expectPanelClosed(page);

    await page.evaluate(() => ((document.querySelector("#drawer") as any).position = "bottom"));
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    const sheetBackground = await sheet(page).evaluate(
      (element) => getComputedStyle(element).backgroundColor
    );
    expect(sheetBackground).toBe("rgba(0, 0, 0, 0)");
  });

  test("320px: no horizontal scroll with a side drawer or the sheet open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, 'position="right"');
    await openPanel(page);
    expect(Math.round((await box(page)).width)).toBe(320);
    expect(await hasHorizontalScroll(page)).toBe(false);
    await page.keyboard.press("Escape");
    await expectPanelClosed(page);
    await page.evaluate(() => ((document.querySelector("#drawer") as any).position = "bottom"));
    await page.locator("#opener").tap();
    await expect(sheet(page)).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
