import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("avatar-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<avatar-mobile></avatar-mobile>");

    await expect(page.locator("avatar-mobile")).toHaveClass(/hydrated/);
  });
});
