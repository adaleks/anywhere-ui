import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test("any-skeleton renders a circle with wave animation", async ({ page }) => {
  await page.setContent('<any-skeleton shape="circle" width="3rem" animation="wave"></any-skeleton>');
  await expect(page.locator("any-skeleton")).toHaveClass(/hydrated/);
  await expect(page.locator("any-skeleton .any-skeleton")).toHaveClass(/any-skeleton-circle/);
  await expect(page.locator("any-skeleton .any-skeleton")).toHaveClass(/any-skeleton-wave/);
});

// `unstyled` set after the first render still reaches the component.
test("any-skeleton applies unstyled at runtime", async ({ page }) => {
  await page.setContent("<any-skeleton width=\"10rem\"></any-skeleton>");
  const host = page.locator("any-skeleton");
  await expect(host).toHaveClass(/hydrated/);
  await expect(host).not.toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-skeleton") as any).unstyled = true));
  await expect(host).toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-skeleton") as any).unstyled = false));
  await expect(host).not.toHaveClass(/any-unstyled/);
});
