import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("popover-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<popover-mobile></popover-mobile>");

    await expect(page.locator("popover-mobile")).toHaveClass(/hydrated/);
  });
});
