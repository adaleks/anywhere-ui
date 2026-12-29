import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("progress-spinner-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<progress-spinner-mobile></progress-spinner-mobile>");

    await expect(page.locator("progress-spinner-mobile")).toHaveClass(/hydrated/);
  });
});
