import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-contextmenu", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent(`
      <any-contextmenu>
        <div id="context-target">Right click me</div>
      </any-contextmenu>
    `);
    await expect(page.locator("any-contextmenu")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-contextmenu") as any).items = [
        { label: "Copy" },
        { label: "Paste" },
      ];
    });
  });

  test("opens at the pointer and selects an item", async ({ page }) => {
    await page.evaluate(() => {
      (window as any).__selected = [];
      document
        .querySelector("any-contextmenu")
        .addEventListener("aOnItemSelect", (event: any) =>
          (window as any).__selected.push(event.detail.item.label)
        );
    });

    await page.locator("#context-target").click({ button: "right" });
    const panel = page.locator("any-contextmenu .any-contextmenu-panel");
    await expect(panel).toBeVisible();

    await page
      .locator("any-contextmenu .any-contextmenu-panel button.any-menu-item")
      .filter({ hasText: "Copy" })
      .click();

    expect(await page.evaluate(() => (window as any).__selected)).toEqual([
      "Copy",
    ]);
    await expect(panel).toBeHidden();
  });

  test("closes on Escape", async ({ page }) => {
    await page.locator("#context-target").click({ button: "right" });
    const panel = page.locator("any-contextmenu .any-contextmenu-panel");
    await expect(panel).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });
});
