import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test("any-progress-bar renders determinate and indeterminate modes", async ({ page }) => {
  await page.setContent('<any-progress-bar value="50" label="Uploading"></any-progress-bar>');
  await expect(page.locator("any-progress-bar")).toHaveClass(/hydrated/);
  await expect(page.locator("any-progress-bar .any-progress-value")).toHaveAttribute("style", /width: 50%/);
  await page.evaluate(() => ((document.querySelector("any-progress-bar") as any).mode = "indeterminate"));
  await expect(page.locator("any-progress-bar .any-progress-track")).toHaveClass(/any-progress-indeterminate/);
});

// `unstyled` set after the first render still reaches the component.
test("any-progress-bar applies unstyled at runtime", async ({ page }) => {
  await page.setContent("<any-progress-bar value=\"40\"></any-progress-bar>");
  const host = page.locator("any-progress-bar");
  await expect(host).toHaveClass(/hydrated/);
  await expect(host).not.toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-progress-bar") as any).unstyled = true));
  await expect(host).toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-progress-bar") as any).unstyled = false));
  await expect(host).not.toHaveClass(/any-unstyled/);
});
