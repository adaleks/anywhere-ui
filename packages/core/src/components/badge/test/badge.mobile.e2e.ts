import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem;display:flex;gap:1rem;align-items:center">
       <any-badge id="count" value="12" ${attributes}></any-badge>
       <any-badge id="dot" value="New messages" dot ${attributes}></any-badge>
     </div>`
  );
  await expect(page.locator("#count")).toHaveClass(/hydrated/);
};

const box = (page: Page, selector: string) => page.locator(`${selector} .any-badge`).boundingBox();
const fontSize = (page: Page, selector: string) =>
  page.locator(`${selector} .any-badge`).evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

test.describe("any-badge mobile", () => {
  test("size and text come from the mobile tokens", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#count")).toBe("mobile");
    expect((await box(page, "#count")).height).toBeCloseTo(26, 0);
    expect(await fontSize(page, "#count")).toBeCloseTo(14, 0);
    expect((await box(page, "#dot")).height).toBeCloseTo(10, 0);
    // the dot keeps its value as the accessible name
    await expect(page.locator("#dot .any-badge")).toHaveAttribute("aria-label", "New messages");
  });

  test("an app can set its own mobile token", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => document.documentElement.style.setProperty("--mobileBadgeHeight", "30px"));
    await expect.poll(async () => (await box(page, "#count")).height).toBeCloseTo(30, 0);
  });

  test("desktop deviceMode keeps the compact badge", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#count")).toBe("desktop");
    expect((await box(page, "#count")).height).toBeCloseTo(24, 0);
    expect(await fontSize(page, "#count")).toBeCloseTo(12, 0);
  });

  test("unstyled drops the badge styles", async ({ page }) => {
    await setup(page, "unstyled");
    const background = await page
      .locator("#count .any-badge")
      .evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(background).toBe("rgba(0, 0, 0, 0)");
    expect((await box(page, "#count")).height).toBeLessThan(26);
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
