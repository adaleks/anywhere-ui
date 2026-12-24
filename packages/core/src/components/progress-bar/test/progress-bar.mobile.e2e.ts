import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem">
       <any-progress-bar id="bar" label="Uploading" value="40" ${attributes}></any-progress-bar>
     </div>`
  );
  await expect(page.locator("#bar")).toHaveClass(/hydrated/);
};

const trackHeight = async (page: Page) => (await page.locator("#bar .any-progress-track").boundingBox()).height;
const headerFont = (page: Page) =>
  page.locator("#bar .any-progress-header").evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

test.describe("any-progress-bar mobile", () => {
  test("a thicker track and the larger mobile text", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#bar")).toBe("mobile");
    expect(await trackHeight(page)).toBeCloseTo(16, 0);
    expect(await headerFont(page)).toBeCloseTo(16, 0);
    await expect(page.locator("#bar [role=progressbar]")).toHaveAttribute("aria-valuenow", "40");
    await expect(page.locator("#bar .any-progress-value-text")).toHaveText("40%");
  });

  test("desktop deviceMode keeps the compact bar", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#bar")).toBe("desktop");
    expect(await trackHeight(page)).toBeCloseTo(12, 0);
    expect(await headerFont(page)).toBeCloseTo(14, 0);
  });

  test("reduced motion stops the animated stripes and the indeterminate bar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await setup(page, "striped animated");
    const stripes = await page
      .locator("#bar .any-progress-value")
      .evaluate((element) => getComputedStyle(element).animationName);
    expect(stripes).toBe("none");
    await page.evaluate(() => ((document.querySelector("#bar") as any).mode = "indeterminate"));
    await expect
      .poll(() => page.locator("#bar .any-progress-value").evaluate((element) => getComputedStyle(element).animationName))
      .toBe("none");
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    expect(await trackHeight(page)).toBeLessThan(16);
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
