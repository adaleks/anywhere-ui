import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test("any-progress-bar renders determinate and indeterminate modes", async ({ page }) => {
  await page.setContent('<any-progress-bar value="50" label="Uploading"></any-progress-bar>');
  await expect(page.locator("any-progress-bar")).toHaveClass(/hydrated/);
  await expect(page.locator("any-progress-bar .any-progress-value")).toHaveAttribute("style", /width: 50%/);
  await page.evaluate(() => ((document.querySelector("any-progress-bar") as any).mode = "indeterminate"));
  await expect(page.locator("any-progress-bar .any-progress-track")).toHaveClass(/any-progress-indeterminate/);
});
