import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("rating-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<rating-mobile></rating-mobile>");

    await expect(page.locator("rating-mobile")).toHaveClass(/hydrated/);
  });
});
