import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("progress-bar-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<progress-bar-mobile></progress-bar-mobile>");

    await expect(page.locator("progress-bar-mobile")).toHaveClass(/hydrated/);
  });
});
