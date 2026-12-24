import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-badge", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-badge></any-badge>");

    await expect(page.locator("any-badge")).toHaveClass(/hydrated/);
  });

  test("dot hides the value and keeps it as the label", async ({ page }) => {
    await page.setContent('<any-badge value="5"></any-badge>');
    const badge = page.locator("any-badge .any-badge");
    await expect(badge).toHaveText("5");

    await page.evaluate(() => ((document.querySelector("any-badge") as any).dot = true));
    await expect(badge).toHaveClass(/any-badge-dot/);
    await expect(badge).toHaveText("");
    await expect(badge).toHaveAttribute("aria-label", "5");
    const box = await badge.boundingBox();
    expect(Math.round(box!.width)).toBe(Math.round(box!.height));

    await page.evaluate(() => ((document.querySelector("any-badge") as any).dot = false));
    await expect(badge).toHaveText("5");
    await expect(badge).not.toHaveClass(/any-badge-dot/);
  });
});
