import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("menu-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<menu-mobile></menu-mobile>");

    await expect(page.locator("menu-mobile")).toHaveClass(/hydrated/);
  });
});
