import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("tab-view-programmatic", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<tab-view-programmatic></tab-view-programmatic>");

    await expect(page.locator("tab-view-programmatic")).toHaveClass(/hydrated/);
  });
});
