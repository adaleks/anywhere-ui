import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("contextmenu-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<contextmenu-mobile></contextmenu-mobile>");

    await expect(page.locator("contextmenu-mobile")).toHaveClass(/hydrated/);
  });
});
