import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { mockIconifyApi } from "../../../utils/test/iconify";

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

  test("renders Iconify icons as inline SVG inside the shadow root", async ({ page }) => {
    await mockIconifyApi(page);
    await page.evaluate(() => {
      (document.querySelector("any-breadcrumb") as any).items = [
        { label: "Home", icon: "fa-solid:home", url: "/" },
        { label: "Library", icon: "text:L", url: "/library" },
        { label: "Data", icon: "fa-solid:database" },
      ];
    });
    const icons = page.locator("any-breadcrumb .any-breadcrumb-icon");
    await expect(icons).toHaveCount(3);
    await expect(icons.nth(0).locator('svg path[data-icon-name="home"]')).toHaveCount(1);
    await expect(icons.nth(0).locator("svg")).toBeVisible();
    await expect(icons.nth(1)).toHaveText("L");
    await expect(icons.nth(2).locator('svg path[data-icon-name="database"]')).toHaveCount(1);
  });
});

test("any-breadcrumb shows the whole trail on desktop", async ({ page }) => {
  await page.setContent('<any-breadcrumb id="trail"></any-breadcrumb>');
  await page.evaluate(() => {
    (document.querySelector("#trail") as any).items = [
      { label: "Home", url: "#" },
      { label: "Electronics" },
      { label: "Computers" },
      { label: "Laptops" },
      { label: "ThinkPad" },
    ];
  });
  await expect(page.locator("#trail")).toHaveClass(/hydrated/);
  await expect(page.locator("#trail .any-breadcrumb-label")).toHaveCount(5);
  await expect(page.locator("#trail .any-breadcrumb-overflow")).toHaveCount(0);
  await expect(page.locator("#trail")).toHaveAttribute("data-any-device-mode", "desktop");
});
