import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const HEADERS = ["Delivery", "Returns and refunds", "Warranty", "Payment methods"];

const setup = async (page: Page, attributes = "", disabledPanel = -1) => {
  await setMobileContent(
    page,
    `<any-accordion id="faq" ${attributes}>
       ${HEADERS.map(
         (header, index) =>
           `<any-accordion-panel header="${header}"${index === disabledPanel ? " disabled" : ""}>
              <p style="margin:0">${header} answer</p>
            </any-accordion-panel>`
       ).join("")}
     </any-accordion>`
  );
  await expect(page.locator("#faq")).toHaveClass(/hydrated/);
  await expect(page.locator("any-accordion-panel").first()).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    (window as any).toggles = 0;
    document.querySelector("#faq").addEventListener("aOnToggle", () => (window as any).toggles++);
  });
};

const panel = (page: Page, index: number) => page.locator("any-accordion-panel").nth(index);
const header = (page: Page, index: number) => panel(page, index).locator(".any-accordion-header");
const content = (page: Page, index: number) => panel(page, index).locator(".any-accordion-content");

/** The deepest focused element's text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    return active?.textContent?.trim() ?? null;
  });

test.describe("any-accordion mobile", () => {
  test("touch-sized headers and toggle icon; the panels follow the accordion", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#faq")).toBe("mobile");
    expect(await deviceModeOf(page, "any-accordion-panel")).toBe("mobile");
    const box = await header(page, 0).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    const icon = await panel(page, 0).locator(".any-accordion-icon").boundingBox();
    expect(icon.width).toBeGreaterThanOrEqual(24);
    expect(icon.height).toBeGreaterThanOrEqual(24);
  });

  test("a tap opens a panel and closes the open one", async ({ page }) => {
    await setup(page);
    await expect(content(page, 0)).toBeVisible();
    await header(page, 2).tap();
    await expect(content(page, 2)).toBeVisible();
    await expect(content(page, 0)).toBeHidden();
    await expect(header(page, 2)).toHaveAttribute("aria-expanded", "true");
    await expect(header(page, 0)).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => page.evaluate(() => (document.querySelector("#faq") as any).activeIndex)).toBe(2);
    // the open content is a region labelled by its header; a closed one is inert
    const region = panel(page, 2).locator('[role="region"]');
    await expect(region).toHaveAttribute("aria-labelledby", (await header(page, 2).getAttribute("id")) ?? "");
    await expect(header(page, 2)).toHaveAttribute("aria-controls", (await region.getAttribute("id")) ?? "");
    expect(await panel(page, 0).locator('[role="region"]').evaluate((element) => (element as any).inert)).toBe(true);
  });

  test("a tap leaves no hover state behind", async ({ page }) => {
    await setup(page);
    await header(page, 1).tap();
    await expect(content(page, 1)).toBeVisible();
    // the pressed feedback ends with the touch; no hover background stays
    await expect
      .poll(() => header(page, 1).evaluate((button) => getComputedStyle(button).backgroundColor))
      .toBe("rgba(0, 0, 0, 0)");
  });

  test("the content grows with an animation and shows overflow once open", async ({ page }) => {
    await setup(page);
    const wrapper = panel(page, 1).locator(".any-accordion-content-wrapper");
    expect(await wrapper.evaluate((element) => getComputedStyle(element).transitionDuration)).toContain("0.2s");
    await header(page, 1).tap();
    await expect(panel(page, 1).locator(".any-accordion-panel-settled")).toHaveCount(1);
    expect(
      await panel(page, 1).locator(".any-accordion-content-clip").evaluate((element) => getComputedStyle(element).overflow)
    ).toBe("visible");
  });

  test("reduced motion opens the panel without an animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await setup(page);
    const wrapper = panel(page, 1).locator(".any-accordion-content-wrapper");
    expect(await wrapper.evaluate((element) => getComputedStyle(element).transitionDuration)).toBe("0s");
    await header(page, 1).tap();
    await expect(content(page, 1)).toBeVisible();
    await expect(panel(page, 1).locator(".any-accordion-panel-settled")).toHaveCount(1);
  });

  test("keyboard: arrows, Home and End move between enabled headers", async ({ page }) => {
    await setup(page, "", 1);
    await header(page, 0).focus();
    await page.keyboard.press("ArrowDown");
    // Returns and refunds is disabled
    await expect.poll(() => focused(page)).toContain("Warranty");
    await page.keyboard.press("End");
    await expect.poll(() => focused(page)).toContain("Payment methods");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => focused(page)).toContain("Delivery");
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => focused(page)).toContain("Payment methods");
    await page.keyboard.press("Home");
    await expect.poll(() => focused(page)).toContain("Delivery");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(content(page, 2)).toBeVisible();
  });

  test("a disabled accordion or panel cannot be toggled", async ({ page }) => {
    await setup(page, "disabled");
    await expect(header(page, 1)).toBeDisabled();
    await header(page, 1).tap({ force: true });
    await page.waitForTimeout(250);
    await expect(content(page, 1)).toBeHidden();
    await expect(content(page, 0)).toBeVisible();

    await page.evaluate(() => ((document.querySelector("#faq") as any).disabled = false));
    await expect(header(page, 1)).toBeEnabled();
    await page.evaluate(() => ((document.querySelectorAll("any-accordion-panel")[1] as any).disabled = true));
    await header(page, 1).tap({ force: true });
    await page.waitForTimeout(250);
    await expect(content(page, 1)).toBeHidden();
    expect(await page.evaluate(() => (window as any).toggles)).toBe(0);
  });

  test("switching the device mode moves between touch and compact headers", async ({ page }) => {
    await setup(page);
    const icon = panel(page, 0).locator(".any-accordion-icon");
    await page.evaluate(() => ((document.querySelector("#faq") as any).deviceMode = "desktop"));
    await expect.poll(() => deviceModeOf(page, "any-accordion-panel")).toBe("desktop");
    expect((await icon.boundingBox()).width).toBeLessThan(24);
    await page.evaluate(() => ((document.querySelector("#faq") as any).deviceMode = "mobile"));
    await expect.poll(() => deviceModeOf(page, "any-accordion-panel")).toBe("mobile");
    expect((await icon.boundingBox()).width).toBeGreaterThanOrEqual(24);
    expect((await header(page, 0).boundingBox()).height).toBeGreaterThanOrEqual(44);
  });

  test("unstyled on the accordion reaches the panels and drops the mobile styles", async ({ page }) => {
    await setup(page, "unstyled");
    await expect(panel(page, 0)).toHaveClass(/any-unstyled/);
    const minHeight = await header(page, 0).evaluate((button) => getComputedStyle(button).minHeight);
    expect(minHeight).not.toBe("44px");
    // still opens and closes
    await header(page, 1).tap();
    await expect(content(page, 1)).toBeVisible();
  });

  test("320px: no horizontal page scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await header(page, 3).tap();
    await expect(content(page, 3)).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
