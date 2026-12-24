import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("dialog-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<dialog-mobile></dialog-mobile>");

    await expect(page.locator("dialog-mobile")).toHaveClass(/hydrated/);
  });
});
