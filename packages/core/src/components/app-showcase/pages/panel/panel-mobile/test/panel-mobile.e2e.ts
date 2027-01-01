import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("panel-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<panel-mobile></panel-mobile>");

    await expect(page.locator("panel-mobile")).toHaveClass(/hydrated/);
  });
});
