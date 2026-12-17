import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

const ATTRIBUTE = "data-any-device-mode";

const rootMode = (page: any) =>
  page.evaluate((name: string) => document.documentElement.getAttribute(name), ATTRIBUTE);

test.describe("device mode", () => {
  test("defaults to desktop and switches at runtime", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.setContent(`<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    await expect.poll(() => rootMode(page)).toBe("desktop");

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("mobile"));
    await expect.poll(() => rootMode(page)).toBe("mobile");

    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("desktop"));
    await expect.poll(() => rootMode(page)).toBe("desktop");
  });

  test("auto follows the viewport and the configured breakpoint", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.setContent(`<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("auto"));
    await expect.poll(() => rootMode(page)).toBe("desktop");

    await page.setViewportSize({ width: 375, height: 800 });
    await expect.poll(() => rootMode(page)).toBe("mobile");

    await page.setViewportSize({ width: 900, height: 800 });
    await expect.poll(() => rootMode(page)).toBe("desktop");
    await page.evaluate(() => (window as any).AnywhereUI.setMobileBreakpoint(1024));
    await expect.poll(() => rootMode(page)).toBe("mobile");
  });
});

test.describe("device mode on a touch device", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 1180, height: 820 } });

  test("auto treats a touch-only tablet as mobile", async ({ page }) => {
    await page.setContent(`<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("auto"));
    await expect.poll(() => rootMode(page)).toBe("mobile");
  });
});
