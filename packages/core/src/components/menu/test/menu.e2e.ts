import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent("<any-menu></any-menu>");
    await expect(page.locator("any-menu")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-menu") as any).items = [
        { label: "New" },
        { label: "Open recent", items: [{ label: "Project A" }] },
      ];
    });
  });

  test("opens a submenu and selects an item", async ({ page }) => {
    await page.evaluate(() => {
      (window as any).__selected = [];
      document
        .querySelector("any-menu")
        .addEventListener("aOnItemSelect", (event: any) =>
          (window as any).__selected.push(event.detail.item.label)
        );
    });

    await page
      .locator("any-menu button.any-menu-item")
      .filter({ hasText: "Open recent" })
      .click();
    await expect(page.locator("any-menu .any-menu-submenu")).toBeVisible();
    await page
      .locator("any-menu .any-menu-submenu button.any-menu-item")
      .filter({ hasText: "Project A" })
      .click();

    expect(await page.evaluate(() => (window as any).__selected)).toEqual([
      "Project A",
    ]);
    await expect(page.locator("any-menu .any-menu-submenu")).toHaveCount(0);
  });

  test("supports arrow-key navigation and Escape", async ({ page }) => {
    await page.locator("any-menu .any-menu-list").focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("any-menu .any-menu-submenu")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("any-menu .any-menu-submenu")).toHaveCount(0);
  });
});
