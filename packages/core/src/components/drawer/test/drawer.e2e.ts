import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-drawer", () => {
  test("opens from the right and closes from the button", async ({ page }) => {
    await page.setContent(`
      <any-drawer visible header="Filters">
        <p>Drawer body</p>
      </any-drawer>
    `);
    await expect(page.locator("any-drawer")).toHaveClass(/hydrated/);

    const host = page.locator("any-drawer");
    const panel = page.locator("any-drawer .any-drawer");
    await expect(host).toHaveClass(/any-drawer-open/);
    await expect(panel).toBeVisible();
    await expect(panel).toHaveClass(/any-drawer-right/);
    await expect(page.locator("any-drawer .any-drawer-header")).toContainText(
      "Filters"
    );

    await page.locator("any-drawer .any-drawer-close").click();
    await page.waitForTimeout(250);
    await expect(host).not.toHaveClass(/any-drawer-open/);
    await expect(panel).toBeHidden();
  });

  test("supports a left position and Escape dismissal", async ({ page }) => {
    await page.setContent(`
      <any-drawer visible position="left" size="18rem">
        <p>Left drawer</p>
      </any-drawer>
    `);
    await expect(page.locator("any-drawer")).toHaveClass(/hydrated/);
    const panel = page.locator("any-drawer .any-drawer");
    await expect(panel).toHaveClass(/any-drawer-left/);
    await expect(panel).toHaveCSS("width", "288px");

    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    await expect(page.locator("any-drawer")).not.toHaveClass(
      /any-drawer-open/
    );
  });
});
