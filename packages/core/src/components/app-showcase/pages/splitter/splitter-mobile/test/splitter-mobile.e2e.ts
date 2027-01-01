import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("splitter-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<splitter-mobile></splitter-mobile>");

    await expect(page.locator("splitter-mobile")).toHaveClass(/hydrated/);
  });
});
