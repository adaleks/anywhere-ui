import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("toast-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<toast-mobile></toast-mobile>");

    await expect(page.locator("toast-mobile")).toHaveClass(/hydrated/);
  });
});
