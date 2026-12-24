import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOTAL = 500;

const setup = async (page: Page, { lazy = false, attributes = "" } = {}) => {
  await setMobileContent(
    page,
    `<div style="height:40vh;padding:1rem">Above the list</div>
     <any-virtual-scroller id="vs" scroller-height="320px" item-size="24" ${lazy ? 'lazy="true" delay="150"' : ""} ${attributes}>
       <div slot="item"><span class="name">#=item.name#</span></div>
       <div slot="loadingItem"><span class="name">Loading</span></div>
     </any-virtual-scroller>
     <div style="height:150vh">Below the list</div>`
  );
  await page.evaluate(
    ({ lazy, total }) => {
      const scroller = document.querySelector("#vs") as any;
      (window as any).lazyLoads = [];
      (window as any).clicks = [];
      const all = Array.from({ length: total }, (_, index) => ({ name: `Item ${index}` }));
      scroller.addEventListener("aOnItemClick", (event: CustomEvent) => (window as any).clicks.push(event.detail.index));
      if (lazy) {
        scroller.addEventListener("aOnLazyLoad", (event: CustomEvent) => {
          const { first, rows } = event.detail;
          (window as any).lazyLoads.push(first);
          const next = [...scroller.items];
          next.splice(first, rows, ...all.slice(first, first + rows));
          scroller.items = next;
        });
        scroller.items = Array.from({ length: total });
      } else {
        scroller.items = all;
      }
    },
    { lazy, total: TOTAL }
  );
  await expect(page.locator("#vs")).toHaveClass(/hydrated/);
  await expect(page.locator("#vs .any-virtual-scroll-item").first()).toBeVisible();
};

const scrollElement = (page: Page) => page.locator("#vs .any-virtualscroller-scroll");

/** A fast upward finger flick on the list. */
const fling = async (page: Page, distance = 260) => {
  const box = await scrollElement(page).boundingBox();
  const x = box.x + box.width / 2;
  const from = { x, y: box.y + box.height - 20 };
  await touchDrag(page, from, { x, y: from.y - distance }, { steps: 4 });
};

test.describe("any-virtual-scroller mobile", () => {
  test("touch-sized rows even with a smaller itemSize", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#vs")).toBe("mobile");
    const box = await page.locator("#vs .any-virtual-scroll-item").first().boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test("the list keeps its scroll: no chaining into the page", async ({ page }) => {
    await setup(page);
    const overscroll = await scrollElement(page).evaluate((element) => getComputedStyle(element).overscrollBehaviorY);
    expect(overscroll).toBe("contain");
    // a flick at the top of the list does not scroll the page once the list ends
    await scrollElement(page).evaluate((element) => (element.scrollTop = element.scrollHeight));
    const pageBefore = await page.evaluate(() => window.scrollY);
    await fling(page);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageBefore);
  });

  test("a flick scrolls the list and renders the rows it reaches", async ({ page }) => {
    await setup(page);
    await fling(page);
    await fling(page);
    await expect.poll(() => scrollElement(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(200);
    const visible = await page.locator("#vs .any-virtual-scroll-item .name").first().textContent();
    expect(visible).toMatch(/Item \d+/);
  });

  test("lazy: one load when a fling settles, for the page it settled on", async ({ page }) => {
    await setup(page, { lazy: true });
    await expect.poll(() => page.evaluate(() => (window as any).lazyLoads.length)).toBeGreaterThan(0);
    await page.evaluate(() => ((window as any).lazyLoads = []));
    await scrollElement(page).evaluate((element) => element.scrollTo({ top: 44 * 120 }));
    await expect.poll(() => page.evaluate(() => (window as any).lazyLoads.length)).toBe(1);
    await page.waitForTimeout(400);
    const loads = await page.evaluate(() => (window as any).lazyLoads as number[]);
    expect(loads).toHaveLength(1);
    expect(loads[0]).toBeGreaterThan(0);
    await expect(page.locator("#vs .any-virtual-scroll-item .name", { hasText: /^Item 1\d\d$/ }).first()).toBeVisible();
  });

  test("a resize (the address bar hiding) keeps the scroll position and adds no lazy listener", async ({ page }) => {
    await setup(page, { lazy: true });
    await expect.poll(() => page.evaluate(() => (window as any).lazyLoads.length)).toBeGreaterThan(0);
    await scrollElement(page).evaluate((element) => (element.scrollTop = 44 * 60));
    await page.waitForTimeout(400);
    await page.evaluate(() => ((window as any).lazyLoads = []));
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: viewport.width, height: viewport.height - 56 });
    await page.setViewportSize(viewport);
    await page.waitForTimeout(1200);
    expect(await scrollElement(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(44 * 50);
    // one more scroll: exactly one load, not one per resize
    await scrollElement(page).evaluate((element) => (element.scrollTop += 200));
    await expect.poll(() => page.evaluate(() => (window as any).lazyLoads.length)).toBe(1);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (window as any).lazyLoads.length)).toBe(1);
  });

  test("a tap on a row reports its index", async ({ page }) => {
    await setup(page);
    await page.locator("#vs .any-virtual-scroll-item").nth(2).tap();
    expect(await page.evaluate(() => (window as any).clicks)).toEqual([2]);
  });

  test("desktop deviceMode keeps the itemSize rows", async ({ page }) => {
    await setup(page, { attributes: 'device-mode="desktop"' });
    expect(await deviceModeOf(page, "#vs")).toBe("desktop");
    const box = await page.locator("#vs .any-virtual-scroll-item").first().boundingBox();
    expect(box.height).toBeLessThan(44);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, { attributes: "unstyled" });
    const box = await page.locator("#vs .any-virtual-scroll-item").first().boundingBox();
    expect(box.height).toBeLessThan(44);
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
