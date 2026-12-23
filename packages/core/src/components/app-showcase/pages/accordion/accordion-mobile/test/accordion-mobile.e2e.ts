import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("accordion-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<accordion-mobile></accordion-mobile>");

    await expect(page.locator("accordion-mobile")).toHaveClass(/hydrated/);
  });
});
