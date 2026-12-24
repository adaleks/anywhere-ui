import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tree-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tree-mobile></tree-mobile>");

    await expect(page.locator("tree-mobile")).toHaveClass(/hydrated/);
  });
});
