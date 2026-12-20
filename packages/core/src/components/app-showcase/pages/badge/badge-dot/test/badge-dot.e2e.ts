import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("badge-dot", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<badge-dot></badge-dot>");

    await expect(page.locator("badge-dot")).toHaveClass(/hydrated/);
  });
});
