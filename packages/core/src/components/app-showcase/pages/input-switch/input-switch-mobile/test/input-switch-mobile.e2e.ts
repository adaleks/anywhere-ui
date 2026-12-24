import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("input-switch-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-switch-mobile></input-switch-mobile>");

    await expect(page.locator("input-switch-mobile")).toHaveClass(/hydrated/);
  });
});
