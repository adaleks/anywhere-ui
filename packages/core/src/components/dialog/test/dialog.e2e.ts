import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-dialog", () => {
  test("opens as a modal, locks scroll and closes from the button", async ({
    page,
  }) => {
    await page.setContent(`
      <any-dialog visible header="Settings">
        <p>Dialog body</p>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);

    const host = page.locator("any-dialog");
    const panel = page.locator("any-dialog .any-dialog");
    await expect(host).toHaveClass(/any-dialog-open/);
    await expect(panel).toBeVisible();
    await expect(page.locator("any-dialog .any-dialog-header")).toContainText(
      "Settings"
    );
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    );

    await page.locator("any-dialog .any-dialog-close").click();
    await page.waitForTimeout(250);

    await expect(host).not.toHaveClass(/any-dialog-open/);
    await expect(panel).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  });

  test("closes on Escape and renders slot content", async ({ page }) => {
    await page.setContent(`
      <any-dialog visible>
        <strong slot="header">Custom header</strong>
        <p>Custom body</p>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);
    await expect(page.getByText("Custom header")).toBeVisible();
    await expect(page.getByText("Custom body")).toBeVisible();

    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    await expect(page.locator("any-dialog")).not.toHaveClass(
      /any-dialog-open/
    );
  });
});
