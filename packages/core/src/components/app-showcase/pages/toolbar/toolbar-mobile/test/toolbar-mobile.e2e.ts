import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("toolbar-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<toolbar-mobile></toolbar-mobile>");

    await expect(page.locator("toolbar-mobile")).toHaveClass(/hydrated/);
  });
});
