import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem">
       <any-skeleton id="text" shape="text" ${attributes}></any-skeleton>
       <any-skeleton id="sized" shape="text" height="2rem" ${attributes}></any-skeleton>
       <any-skeleton id="rect" ${attributes}></any-skeleton>
       <any-skeleton id="circle" shape="circle" width="3rem" ${attributes}></any-skeleton>
     </div>`
  );
  await expect(page.locator("#text")).toHaveClass(/hydrated/);
};

const height = async (page: Page, selector: string) =>
  (await page.locator(`${selector} .any-skeleton`).boundingBox()).height;

test.describe("any-skeleton mobile", () => {
  test("a text line is as tall as a line of the mobile text; explicit sizes win", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#text")).toBe("mobile");
    expect(await height(page, "#text")).toBeCloseTo(20, 0);
    expect(await height(page, "#sized")).toBeCloseTo(32, 0);
    expect(await height(page, "#rect")).toBeCloseTo(16, 0);
    expect(await height(page, "#circle")).toBeCloseTo(48, 0);
  });

  test("desktop deviceMode keeps the compact line", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#text")).toBe("desktop");
    expect(await height(page, "#text")).toBeCloseTo(16, 0);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    expect(await height(page, "#text")).toBeCloseTo(16, 0);
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
