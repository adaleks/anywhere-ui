import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("vs-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<vs-mobile></vs-mobile>");

    await expect(page.locator("vs-mobile")).toHaveClass(/hydrated/);
  });
});
