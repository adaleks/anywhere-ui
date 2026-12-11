import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-breadcrumb", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent("<any-breadcrumb></any-breadcrumb>");
    await expect(page.locator("any-breadcrumb")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-breadcrumb") as any).items = [
        { label: "Home", url: "/" },
        { label: "Products", url: "/products" },
        { label: "Current" },
      ];
    });
  });

  test("renders the trail and the current page", async ({ page }) => {
    await expect(page.locator("any-breadcrumb .any-breadcrumb-item")).toHaveCount(
      3
    );
    await expect(
      page.locator("any-breadcrumb .any-breadcrumb-separator")
    ).toHaveCount(2);
    await expect(
      page.locator('any-breadcrumb [aria-current="page"]')
    ).toContainText("Current");
  });

  test("emits item selections", async ({ page }) => {
    await page.evaluate(() => {
      (document.querySelector("any-breadcrumb") as any).items = [
        { label: "Home" },
        { label: "Current" },
      ];
    });
    await expect(page.locator("any-breadcrumb")).toHaveClass(/hydrated/);

    const selected: string[] = [];
    await page.evaluate(() => {
      (window as any).__selected = [];
      document
        .querySelector("any-breadcrumb")
        .addEventListener("aOnItemSelect", (event: any) =>
          (window as any).__selected.push(event.detail.item.label)
        );
    });
    await page
      .locator("any-breadcrumb .any-breadcrumb-link")
      .filter({ hasText: "Home" })
      .click();
    expect(await page.evaluate(() => (window as any).__selected)).toEqual([
      "Home",
    ]);
  });
});
