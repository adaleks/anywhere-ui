import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("toggle-button-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<toggle-button-mobile></toggle-button-mobile>");

    await expect(page.locator("toggle-button-mobile")).toHaveClass(/hydrated/);
  });
});
