import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("badge-numbers", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<badge-numbers></badge-numbers>");

    await expect(page.locator("badge-numbers")).toHaveClass(/hydrated/);
  });
});
