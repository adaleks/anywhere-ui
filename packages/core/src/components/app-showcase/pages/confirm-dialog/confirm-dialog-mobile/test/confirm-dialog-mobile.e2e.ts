import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("confirm-dialog-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<confirm-dialog-mobile></confirm-dialog-mobile>");

    await expect(page.locator("confirm-dialog-mobile")).toHaveClass(/hydrated/);
  });
});
