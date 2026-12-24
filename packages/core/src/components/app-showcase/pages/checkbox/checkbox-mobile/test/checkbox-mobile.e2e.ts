import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("checkbox-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<checkbox-mobile></checkbox-mobile>");

    await expect(page.locator("checkbox-mobile")).toHaveClass(/hydrated/);
  });
});
