import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem">
       <any-message id="message" severity="warning" text="Your session ends in 2 minutes." closable ${attributes}></any-message>
     </div>`
  );
  await expect(page.locator("#message")).toHaveClass(/hydrated/);
};

const fontSize = (page: Page) =>
  page.locator("#message .any-message").evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

test.describe("any-message mobile", () => {
  test("larger text and a touch-sized close button", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#message")).toBe("mobile");
    expect(await fontSize(page)).toBeCloseTo(16, 0);
    const close = await page.locator('#message [part~="closeButton"] button').boundingBox();
    expect(close.width).toBeGreaterThanOrEqual(44);
    expect(close.height).toBeGreaterThanOrEqual(44);
  });

  test("a tap on the close button closes it", async ({ page }) => {
    await setup(page);
    await page.locator('#message [part~="closeButton"] button').tap();
    await expect(page.locator("#message")).toHaveClass(/any-message-hidden/);
  });

  test("an app's --messageFontSize wins over the mobile size", async ({ page }) => {
    await setup(page, 'style="--messageFontSize: 20px"');
    expect(await fontSize(page)).toBeCloseTo(20, 0);
  });

  test("desktop deviceMode keeps the compact message", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#message")).toBe("desktop");
    expect(await fontSize(page)).toBeCloseTo(14, 0);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    const padding = await page
      .locator("#message .any-message")
      .evaluate((element) => getComputedStyle(element).paddingTop);
    expect(padding).toBe("0px");
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
