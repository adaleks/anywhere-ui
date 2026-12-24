import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tag-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tag-mobile></tag-mobile>");

    await expect(page.locator("tag-mobile")).toHaveClass(/hydrated/);
  });
});
