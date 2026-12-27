import { expect } from "@playwright/test";
import { test } from "./playwright";
import { setMobileContent } from "./mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).
test.describe("mobile project", () => {
  test("auto resolves to mobile on a phone and controls are touch-sized", async ({ page }) => {
    await setMobileContent(
      page,
      `<any-button label="Save"></any-button><any-input-text placeholder="Name"></any-input-text>`
    );
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    const sizes = await page.evaluate(() => ({
      touch: matchMedia("(hover: none) and (pointer: coarse)").matches,
      width: innerWidth,
      button: document.querySelector("any-button")!.shadowRoot!.querySelector("button")!.getBoundingClientRect().height,
      input: document.querySelector("any-input-text")!.shadowRoot!.querySelector("input")!.getBoundingClientRect().height,
    }));
    expect(sizes.touch).toBe(true);
    expect(sizes.width).toBeLessThanOrEqual(768);
    expect(sizes.button).toBeGreaterThanOrEqual(44);
    expect(sizes.input).toBeGreaterThanOrEqual(44);
  });

  test("taps activate components", async ({ page }) => {
    await setMobileContent(page, `<any-button label="Save"></any-button>`);
    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
    const clicks = await page.spyOnEvent("aOnClick");
    await page.locator("any-button button").tap();
    await expect.poll(() => clicks.length).toBe(1);
  });

  test("unstyled components keep their unstyled look", async ({ page }) => {
    await setMobileContent(page, `<any-input-text unstyled placeholder="Name"></any-input-text>`);
    await expect(page.locator("any-input-text")).toHaveClass(/hydrated/);
    const padding = await page.evaluate(
      () => getComputedStyle(document.querySelector("any-input-text")!.shadowRoot!.querySelector("input")!).paddingTop
    );
    expect(padding).not.toBe("12px");
  });
});
