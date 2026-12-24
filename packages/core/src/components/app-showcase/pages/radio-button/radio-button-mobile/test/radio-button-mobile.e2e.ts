import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("radio-button-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<radio-button-mobile></radio-button-mobile>");

    await expect(page.locator("radio-button-mobile")).toHaveClass(/hydrated/);
  });
});
