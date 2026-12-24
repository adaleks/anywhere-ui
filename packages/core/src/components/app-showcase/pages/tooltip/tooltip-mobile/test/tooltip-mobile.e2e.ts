import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tooltip-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tooltip-mobile></tooltip-mobile>");

    await expect(page.locator("tooltip-mobile")).toHaveClass(/hydrated/);
  });
});
