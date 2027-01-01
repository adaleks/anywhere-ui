import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("fieldset-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<fieldset-mobile></fieldset-mobile>");

    await expect(page.locator("fieldset-mobile")).toHaveClass(/hydrated/);
  });
});
