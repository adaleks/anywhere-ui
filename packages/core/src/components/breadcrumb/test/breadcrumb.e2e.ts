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

  test("exposes its documented CSS parts to ::part()", async ({ page }) => {
    await page.evaluate(() => {
      (document.querySelector("any-breadcrumb") as any).items = [
        { label: "Home", url: "/", icon: "text:⌂" },
        { label: "Current" },
      ];
    });
    const parts = ["list", "item", "link", "separator", "icon", "label"];
    await page.addStyleTag({
      content: parts
        .map((part) => `any-breadcrumb::part(${part}) { outline: 3px solid rgb(1, 2, 3); }`)
        .join("\n"),
    });
    await expect(page.locator("any-breadcrumb .any-breadcrumb-icon")).toHaveCount(1);
    const outlined = await page.evaluate((names) => {
      const shadow = document.querySelector("any-breadcrumb").shadowRoot;
      return names.map((part) => {
        const element = shadow.querySelector(`[part~="${part}"]`);
        return element ? getComputedStyle(element).outlineColor : `${part}: missing`;
      });
    }, parts);
    expect(outlined).toEqual(parts.map(() => "rgb(1, 2, 3)"));
  });
});
