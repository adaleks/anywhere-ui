import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("multiselect-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<multiselect-mobile></multiselect-mobile>");

    await expect(page.locator("multiselect-mobile")).toHaveClass(/hydrated/);
  });
});
