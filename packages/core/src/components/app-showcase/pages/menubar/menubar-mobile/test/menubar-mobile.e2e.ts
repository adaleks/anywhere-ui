import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("menubar-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<menubar-mobile></menubar-mobile>");

    await expect(page.locator("menubar-mobile")).toHaveClass(/hydrated/);
  });
});
