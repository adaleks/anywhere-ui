import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tab-view-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tab-view-mobile></tab-view-mobile>");

    await expect(page.locator("tab-view-mobile")).toHaveClass(/hydrated/);
  });
});
