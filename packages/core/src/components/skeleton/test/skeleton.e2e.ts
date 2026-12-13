import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test("any-skeleton renders a circle with wave animation", async ({ page }) => {
  await page.setContent('<any-skeleton shape="circle" width="3rem" animation="wave"></any-skeleton>');
  await expect(page.locator("any-skeleton")).toHaveClass(/hydrated/);
  await expect(page.locator("any-skeleton .any-skeleton")).toHaveClass(/any-skeleton-circle/);
  await expect(page.locator("any-skeleton .any-skeleton")).toHaveClass(/any-skeleton-wave/);
});
