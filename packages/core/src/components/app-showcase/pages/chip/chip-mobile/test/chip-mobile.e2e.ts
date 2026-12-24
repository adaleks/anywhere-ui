import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("chip-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<chip-mobile></chip-mobile>");

    await expect(page.locator("chip-mobile")).toHaveClass(/hydrated/);
  });
});
