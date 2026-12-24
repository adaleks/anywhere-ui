import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-menubar", () => {
  test("renders a horizontal menu with submenus", async ({ page }) => {
    await page.setContent("<any-menubar></any-menubar>");
    await expect(page.locator("any-menubar")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-menubar") as any).items = [
        { label: "File", items: [{ label: "New" }] },
        { label: "Help" },
      ];
    });

    const root = page.locator("any-menubar any-menu .any-menu-list");
    await expect(root).toHaveClass(/any-menu-horizontal/);
    await page
      .locator("any-menubar button.any-menu-item")
      .filter({ hasText: "File" })
      .click();
    await expect(
      page.locator("any-menubar .any-menu-submenu")
    ).toBeVisible();
  });

  test("marks its host as the documented root part", async ({ page }) => {
    await page.setContent("<any-menubar></any-menubar>");
    await expect(page.locator("any-menubar")).toHaveClass(/hydrated/);
    await expect(page.locator("any-menubar")).toHaveAttribute("part", "root");
  });
});
