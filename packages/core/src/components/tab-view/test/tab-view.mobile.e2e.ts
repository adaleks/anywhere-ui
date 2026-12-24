import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const HEADERS = ["Overview", "Specifications", "Reviews", "Shipping", "Returns", "Questions"];

const setup = async (page: Page, attributes = "swipeable", disabled = -1) => {
  await setMobileContent(
    page,
    `<div style="padding:1rem">
       <any-tab-view id="tabs" ${attributes}>
         ${HEADERS.map(
           (header, index) =>
             `<any-tab-panel header="${header}"${index === disabled ? " disabled" : ""}>
                <p style="min-height:14rem">${header} content</p>
                ${index === 0 ? '<div id="wide" style="overflow-x:auto"><div style="width:900px;height:3rem">Wide</div></div>' : ""}
              </any-tab-panel>`
         ).join("")}
       </any-tab-view>
       <div style="height:120vh"></div>
     </div>`
  );
  await expect(page.locator("#tabs")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    (window as any).changes = [];
    document
      .querySelector("#tabs")
      .addEventListener("aOnTabChange", (event: CustomEvent) => (window as any).changes.push(event.detail.index));
  });
};

const tab = (page: Page, header: string) =>
  page.locator('#tabs [role="tab"]', { hasText: header });
const selected = (page: Page) =>
  page.locator('#tabs [role="tab"][aria-selected="true"]');
const changes = (page: Page) => page.evaluate(() => (window as any).changes as number[]);
const navContent = (page: Page) => page.locator("#tabs .any-tabview-nav-content");

/** A sideways swipe across the middle of the panels. */
const swipe = async (page: Page, direction: "left" | "right", from = "#tabs .any-tabview-panels") => {
  const box = await page.locator(from).first().boundingBox();
  const y = box.y + Math.min(box.height / 2, 80);
  const left = { x: box.x + box.width * 0.2, y };
  const right = { x: box.x + box.width * 0.8, y };
  await touchDrag(page, direction === "left" ? right : left, direction === "left" ? left : right, { steps: 8 });
};

/** The deepest focused element's text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    return active?.textContent?.trim() ?? null;
  });

test.describe("any-tab-view mobile", () => {
  test("touch-sized tabs in a tab list that scrolls sideways with fade edges", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#tabs")).toBe("mobile");
    const box = await tab(page, "Overview").boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);

    // more tabs than fit: the list scrolls and its end fades out
    const overflow = await navContent(page).evaluate((nav) => nav.scrollWidth > nav.clientWidth);
    expect(overflow).toBe(true);
    const container = page.locator("#tabs .any-tabview-nav-container");
    await expect(container).toHaveClass(/any-tabview-fade-end/);
    await expect(container).not.toHaveClass(/any-tabview-fade-start/);
    const mask = await navContent(page).evaluate((nav) => getComputedStyle(nav).maskImage || getComputedStyle(nav).webkitMaskImage);
    expect(mask).toContain("linear-gradient");

    await navContent(page).evaluate((nav) => (nav.scrollLeft = nav.scrollWidth));
    await expect(container).toHaveClass(/any-tabview-fade-start/);
    await expect(container).not.toHaveClass(/any-tabview-fade-end/);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap opens a tab and keeps it in view", async ({ page }) => {
    await setup(page);
    await tab(page, "Reviews").tap();
    await expect(selected(page)).toHaveText("Reviews");
    await expect(page.locator("#tabs any-tab-panel[header='Reviews'] p")).toBeVisible();
    expect(await changes(page)).toEqual([2]);

    // the active tab is scrolled fully into the tab list, also when set from code
    await page.evaluate(() => ((document.querySelector("#tabs") as any).activeIndex = 5));
    await expect(selected(page)).toHaveText("Questions");
    await expect
      .poll(async () => {
        const nav = await navContent(page).boundingBox();
        const last = await tab(page, "Questions").boundingBox();
        return last.x >= nav.x - 1 && last.x + last.width <= nav.x + nav.width + 1;
      })
      .toBe(true);
    // a change from code is not a user's tab change
    expect(await changes(page)).toEqual([2]);
  });

  test("swipeable: a sideways swipe on the panels opens the next or previous tab", async ({ page }) => {
    await setup(page, "swipeable", 2);
    await swipe(page, "left");
    await expect(selected(page)).toHaveText("Specifications");
    // the disabled Reviews tab is skipped
    await swipe(page, "left");
    await expect(selected(page)).toHaveText("Shipping");
    await swipe(page, "right");
    await expect(selected(page)).toHaveText("Specifications");
    await swipe(page, "right");
    await expect(selected(page)).toHaveText("Overview");
    // there is no tab before the first one
    await swipe(page, "right");
    await expect(selected(page)).toHaveText("Overview");
    expect(await changes(page)).toEqual([1, 3, 1, 0]);
  });

  test("a vertical drag scrolls the page instead of changing the tab", async ({ page }) => {
    await setup(page);
    const box = await page.locator("#tabs .any-tabview-panels").boundingBox();
    const from = { x: box.x + box.width / 2, y: box.y + box.height - 10 };
    await touchDrag(page, from, { x: from.x - 30, y: from.y - 220 }, { steps: 10 });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
    await expect(selected(page)).toHaveText("Overview");
    expect(await changes(page)).toEqual([]);
  });

  test("a swipe inside a sideways scrolling element scrolls it, not the tabs", async ({ page }) => {
    await setup(page);
    await swipe(page, "left", "#wide");
    await expect(selected(page)).toHaveText("Overview");
    expect(await page.locator("#wide").evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  });

  test("without swipeable a swipe does nothing", async ({ page }) => {
    await setup(page, "");
    await swipe(page, "left");
    await page.waitForTimeout(200);
    await expect(selected(page)).toHaveText("Overview");
  });

  test("keyboard: arrows, Home and End move between enabled tabs", async ({ page }) => {
    await setup(page, "swipeable", 1);
    // one tab stop: the active tab
    await expect(page.locator('#tabs [role="tab"][tabindex="0"]')).toHaveText("Overview");
    await expect(page.locator('#tabs [role="tab"][tabindex="-1"]')).toHaveCount(5);
    await tab(page, "Overview").focus();
    await page.keyboard.press("ArrowRight");
    // Specifications is disabled
    await expect(selected(page)).toHaveText("Reviews");
    await expect.poll(() => focused(page)).toBe("Reviews");
    await page.keyboard.press("End");
    await expect(selected(page)).toHaveText("Questions");
    await page.keyboard.press("ArrowRight");
    await expect(selected(page)).toHaveText("Overview");
    await page.keyboard.press("ArrowLeft");
    await expect(selected(page)).toHaveText("Questions");
    await page.keyboard.press("Home");
    await expect(selected(page)).toHaveText("Overview");
    await expect(tab(page, "Specifications")).toHaveAttribute("aria-disabled", "true");
  });

  test("a disabled tab cannot be opened by a tap", async ({ page }) => {
    await setup(page, "swipeable", 3);
    await tab(page, "Shipping").tap({ force: true });
    await page.waitForTimeout(200);
    await expect(selected(page)).toHaveText("Overview");
    expect(await changes(page)).toEqual([]);
  });

  test("switching the device mode moves between touch and compact tabs", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#tabs") as any).deviceMode = "desktop"));
    await expect.poll(() => deviceModeOf(page, "#tabs")).toBe("desktop");
    const mask = await navContent(page).evaluate((nav) => getComputedStyle(nav).maskImage);
    expect(mask).toBe("none");
    // a desktop tab view ignores swipes
    await swipe(page, "left");
    await page.waitForTimeout(200);
    await expect(selected(page)).toHaveText("Overview");

    await page.evaluate(() => ((document.querySelector("#tabs") as any).deviceMode = "mobile"));
    await expect.poll(() => deviceModeOf(page, "#tabs")).toBe("mobile");
    await swipe(page, "left");
    await expect(selected(page)).toHaveText("Specifications");
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, "swipeable unstyled");
    const styles = await tab(page, "Overview").evaluate((link) => ({
      minHeight: getComputedStyle(link).minHeight,
      mask: getComputedStyle(link.closest(".any-tabview-nav-content")).maskImage,
    }));
    expect(styles.minHeight).not.toBe("44px");
    expect(styles.mask).toBe("none");
  });

  test("320px: the tab list scrolls inside the component, not the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
    await tab(page, "Overview").focus();
    await page.keyboard.press("End");
    await expect(selected(page)).toHaveText("Questions");
    expect(await hasHorizontalScroll(page)).toBe(false);
    const nav = await navContent(page).boundingBox();
    expect(nav.x + nav.width).toBeLessThanOrEqual(320);
  });
});
