import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("autocomplete-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<autocomplete-mobile></autocomplete-mobile>");

    await expect(page.locator("autocomplete-mobile")).toHaveClass(/hydrated/);
  });
});
