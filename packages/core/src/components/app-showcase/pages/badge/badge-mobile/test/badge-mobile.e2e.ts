import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("badge-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<badge-mobile></badge-mobile>");

    await expect(page.locator("badge-mobile")).toHaveClass(/hydrated/);
  });
});
