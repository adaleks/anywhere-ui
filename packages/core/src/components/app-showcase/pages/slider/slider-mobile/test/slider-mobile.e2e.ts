import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("slider-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<slider-mobile></slider-mobile>");

    await expect(page.locator("slider-mobile")).toHaveClass(/hydrated/);
  });
});
