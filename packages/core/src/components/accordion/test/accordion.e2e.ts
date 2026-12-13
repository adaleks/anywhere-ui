import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test("any-accordion opens a panel", async ({ page }) => {
  await page.setContent(
    '<any-accordion><any-accordion-panel header="One">First</any-accordion-panel><any-accordion-panel header="Two">Second</any-accordion-panel></any-accordion>'
  );
  await expect(page.locator("any-accordion")).toHaveClass(/hydrated/);
  await page.locator("any-accordion-panel").nth(1).locator("button").click();
  await expect(page.locator("any-accordion-panel").nth(1).locator(".any-accordion-content")).toBeVisible();
});
