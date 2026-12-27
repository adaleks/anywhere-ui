import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("password-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<password-mobile></password-mobile>");

    await expect(page.locator("password-mobile")).toHaveClass(/hydrated/);
  });
});
