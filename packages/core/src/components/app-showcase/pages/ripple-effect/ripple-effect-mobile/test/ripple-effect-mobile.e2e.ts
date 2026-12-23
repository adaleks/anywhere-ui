import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("ripple-effect-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<ripple-effect-mobile></ripple-effect-mobile>");

    await expect(page.locator("ripple-effect-mobile")).toHaveClass(/hydrated/);
  });
});
