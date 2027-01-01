import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("card-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<card-mobile></card-mobile>");

    await expect(page.locator("card-mobile")).toHaveClass(/hydrated/);
  });
});
