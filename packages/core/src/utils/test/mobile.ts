import type { Page } from "@playwright/test";

/**
 * Helpers for `test/<name>.mobile.e2e.ts` files, which run in the "mobile"
 * Playwright project (an emulated phone with touch input).
 */

/** Loads `html` with the global theme stylesheet and puts the page in `auto` device mode. */
export const setMobileContent = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await page.waitForFunction(() => typeof (window as any).AnywhereUI?.setDeviceMode === "function");
  await page.evaluate(() => (window as any).AnywhereUI.setDeviceMode("auto"));
  await page.waitForFunction(
    () => document.documentElement.getAttribute("data-any-device-mode") === "mobile"
  );
};

/** The resolved device mode of an element (`data-any-device-mode`). */
export const deviceModeOf = (page: Page, selector: string) =>
  page.evaluate(
    (target) => document.querySelector(target)?.getAttribute("data-any-device-mode") ?? null,
    selector
  );
