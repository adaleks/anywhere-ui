import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-popover", () => {
  test("toggles from the trigger and closes on Escape", async ({ page }) => {
    await page.setContent(`
      <any-popover>
        <button slot="trigger">Open</button>
        <div>Popover content</div>
      </any-popover>
    `);
    await expect(page.locator("any-popover")).toHaveClass(/hydrated/);

    const panel = page.locator("any-popover .any-popover");
    await expect(panel).toBeHidden();

    await page.locator('any-popover [slot="trigger"]').click();
    await expect(panel).toBeVisible();
    await expect(page.getByText("Popover content")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });

  test("closes on outside pointerdown", async ({ page }) => {
    await page.setContent(`
      <any-popover>
        <button slot="trigger">Open</button>
        <div>Popover content</div>
      </any-popover>
    `);
    await expect(page.locator("any-popover")).toHaveClass(/hydrated/);

    const trigger = page.locator('any-popover [slot="trigger"]');
    await trigger.click();
    const panel = page.locator("any-popover .any-popover");
    await expect(panel).toBeVisible();

    await page.mouse.click(5, 500);
    await expect(panel).toBeHidden();
  });
});
