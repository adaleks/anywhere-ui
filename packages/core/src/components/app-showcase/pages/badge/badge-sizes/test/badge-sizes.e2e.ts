import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("badge-sizes", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<badge-sizes></badge-sizes>");

    await expect(page.locator("badge-sizes")).toHaveClass(/hydrated/);
  });
});
