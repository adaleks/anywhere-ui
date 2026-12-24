import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("select-button-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<select-button-mobile></select-button-mobile>");

    await expect(page.locator("select-button-mobile")).toHaveClass(/hydrated/);
  });
});
