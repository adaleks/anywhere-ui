import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tree-table-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tree-table-mobile></tree-table-mobile>");

    await expect(page.locator("tree-table-mobile")).toHaveClass(/hydrated/);
  });
});
