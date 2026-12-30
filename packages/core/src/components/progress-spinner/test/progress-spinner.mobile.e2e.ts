import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem; display:flex; align-items:center; gap:0.75rem">
       <any-progress-spinner id="spinner" ${attributes}></any-progress-spinner>
       <span>Loading the orders</span>
     </div>`
  );
  await expect(page.locator("#spinner")).toHaveClass(/hydrated/);
};

const size = async (page: Page) => {
  const box = await page.locator("#spinner").boundingBox();
  return [Math.round(box.width), Math.round(box.height)];
};

test.describe("any-progress-spinner mobile", () => {
  test("a larger spinner next to the larger mobile text", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#spinner")).toBe("mobile");
    expect(await size(page)).toEqual([48, 48]);
    await expect(page.getByRole("progressbar", { name: "Loading" })).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("desktop deviceMode keeps the compact spinner", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#spinner")).toBe("desktop");
    expect(await size(page)).toEqual([40, 40]);
  });

  test("an app's size wins over the mobile size", async ({ page }) => {
    await setup(page, 'style="--progressSpinnerSize: 1.5rem"');
    expect(await size(page)).toEqual([24, 24]);
  });

  test("a tap on it does nothing and does not take the focus", async ({ page }) => {
    await setup(page);
    await page.locator("#spinner").tap();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("unstyled keeps the size and drops the colors", async ({ page }) => {
    await setup(page, "unstyled");
    expect(await size(page)).toEqual([40, 40]);
    const track = await page
      .locator("#spinner")
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="track"]')!).stroke);
    expect(track).toBe("rgba(0, 0, 0, 0)");
  });
});
