import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("menubar-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<menubar-mobile></menubar-mobile>");

    await expect(page.locator("menubar-mobile")).toHaveClass(/hydrated/);
  });
});
