import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("date-picker-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<date-picker-mobile></date-picker-mobile>");

    await expect(page.locator("date-picker-mobile")).toHaveClass(/hydrated/);
  });
});
