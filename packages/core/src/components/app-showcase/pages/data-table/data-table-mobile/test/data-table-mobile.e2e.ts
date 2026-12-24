import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("data-table-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<data-table-mobile></data-table-mobile>");

    await expect(page.locator("data-table-mobile")).toHaveClass(/hydrated/);
  });
});
