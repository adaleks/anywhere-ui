import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("breadcrumb-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<breadcrumb-mobile></breadcrumb-mobile>");

    await expect(page.locator("breadcrumb-mobile")).toHaveClass(/hydrated/);
  });
});
