import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("input-text-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-text-mobile></input-text-mobile>");

    await expect(page.locator("input-text-mobile")).toHaveClass(/hydrated/);
  });
});
