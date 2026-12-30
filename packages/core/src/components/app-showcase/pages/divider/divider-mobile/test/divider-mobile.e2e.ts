import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("divider-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<divider-mobile></divider-mobile>");

    await expect(page.locator("divider-mobile")).toHaveClass(/hydrated/);
  });
});
