import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("skeleton-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<skeleton-mobile></skeleton-mobile>");

    await expect(page.locator("skeleton-mobile")).toHaveClass(/hydrated/);
  });
});
