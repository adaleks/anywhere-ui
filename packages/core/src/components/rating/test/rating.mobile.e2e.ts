import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <label for="field">Rate your trip</label>
       <any-rating id="field" ${attributes}></any-rating>
     </div>`,
  );
  await expect(page.locator("#field")).toHaveClass(/hydrated/);
};

const star = (page: Page, value: number) => page.locator("#field [role='radio']").nth(value - 1);

const starSize = (page: Page) => star(page, 1).evaluate((el) => Math.round(el.getBoundingClientRect().height));

test.describe("any-rating mobile", () => {
  test("every star reaches the touch target without a horizontal scroll", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#field")).toBe("mobile");
    expect(await starSize(page)).toBeGreaterThanOrEqual(44);
    expect(await hasHorizontalScroll(page)).toBe(false);
    // ten stars on a 320px phone wrap instead of overflowing
    await page.setViewportSize({ width: 320, height: 640 });
    await page.locator("#field").evaluate((el: any) => (el.stars = 10));
    await expect(page.locator("#field [role='radio']")).toHaveCount(10);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap picks a star, a second tap clears it, and no hover preview stays behind", async ({ page }) => {
    await setup(page);
    await star(page, 4).tap();
    await expect(page.locator("#field")).toHaveJSProperty("value", 4);
    await expect(page.locator("#field .any-rating-star-on")).toHaveCount(4);
    await expect(page.locator("#field .any-rating-star-preview")).toHaveCount(0);
    await star(page, 4).tap();
    await expect(page.locator("#field")).toHaveJSProperty("value", null);
    await expect(page.locator("#field .any-rating-star-on")).toHaveCount(0);
  });

  test("the keyboard of a radio group works on a phone too", async ({ page }) => {
    await setup(page, 'value="2"');
    await star(page, 2).tap();
    await expect(page.locator("#field")).toHaveJSProperty("value", null);
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#field")).toHaveJSProperty("value", 1);
  });

  test("deviceMode desktop keeps the theme size; disabled takes no tap", async ({ page }) => {
    await setup(page, 'device-mode="desktop" value="2"');
    expect(await deviceModeOf(page, "#field")).toBe("desktop");
    await expect.poll(() => starSize(page)).toBeLessThan(44);
    await page.locator("#field").evaluate((el: any) => Object.assign(el, { deviceMode: "mobile", disabled: true }));
    await star(page, 5).tap({ force: true });
    await expect(page.locator("#field")).toHaveJSProperty("value", 2);
  });

  test("unstyled drops the touch sizes", async ({ page }) => {
    await setup(page, "unstyled");
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    await expect.poll(() => starSize(page)).toBeLessThan(44);
  });
});
