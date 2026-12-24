import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-tooltip", () => {
  test("shows on hover and hides on leave", async ({ page }) => {
    await page.setContent(`
      <any-tooltip content="Helpful text">
        <button id="trigger">Hover me</button>
      </any-tooltip>
    `);
    await expect(page.locator("any-tooltip")).toHaveClass(/hydrated/);

    const tooltip = page.locator("any-tooltip .any-tooltip");
    await expect(tooltip).toBeHidden();

    await page.locator("#trigger").hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText("Helpful text");

    await page.mouse.move(5, 5);
    await expect(tooltip).toBeHidden();
  });

  test("shows on focus and hides on Escape", async ({ page }) => {
    await page.setContent(`
      <any-tooltip content="Keyboard help">
        <button id="trigger">Focus me</button>
      </any-tooltip>
    `);
    await expect(page.locator("any-tooltip")).toHaveClass(/hydrated/);

    await page.locator("#trigger").focus();
    const tooltip = page.locator("any-tooltip .any-tooltip");
    await expect(tooltip).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
  });
});
