import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("drawer-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<drawer-mobile></drawer-mobile>");

    await expect(page.locator("drawer-mobile")).toHaveClass(/hydrated/);
  });
});
