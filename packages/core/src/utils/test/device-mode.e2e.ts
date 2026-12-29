import { expect } from "@playwright/test";
import { test } from "./playwright";

const ATTRIBUTE = "data-any-device-mode";

const rootMode = (page: any) =>
  page.evaluate((name: string) => document.documentElement.getAttribute(name), ATTRIBUTE);

test.describe("device mode", () => {
  test("defaults to auto: desktop on a wide window, mobile on a narrow one (#385)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.setContent(`<any-button label="Save"></any-button>`);
    const button = page.locator("any-button");
    await expect(button).toHaveClass(/hydrated/);
    expect(await page.evaluate(() => (window as any).AnywhereUI.config.get("deviceMode"))).toBe("auto");
    await expect.poll(() => rootMode(page)).toBe("desktop");
    await expect(button).toHaveAttribute(ATTRIBUTE, "desktop");

    await page.setViewportSize({ width: 375, height: 800 });
    await expect.poll(() => rootMode(page)).toBe("mobile");
    await expect(button).toHaveAttribute(ATTRIBUTE, "mobile");
  });

  test("deviceMode desktop keeps the desktop presentation on a narrow window", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.addInitScript(() => {
      (window as any).AnywhereUI = { config: { deviceMode: "desktop" } };
    });
    await page.setContent(`<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    await expect.poll(() => rootMode(page)).toBe("desktop");
    await expect(page.locator("any-button")).toHaveAttribute(ATTRIBUTE, "desktop");
  });

  test("switches at runtime", async ({ page }) => {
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

  test("auto, the default, treats a touch-only tablet as mobile", async ({ page }) => {
    await page.setContent(`<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    await expect.poll(() => rootMode(page)).toBe("mobile");
  });
});
