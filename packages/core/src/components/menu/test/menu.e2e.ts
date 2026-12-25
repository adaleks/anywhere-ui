import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { mockIconifyApi } from "../../../utils/test/iconify";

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
    await expect(page.locator("any-menu button.any-menu-item")).toHaveCount(2);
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
    const list = page.locator("any-menu .any-menu-list");
    await expect(list).toBeVisible();
    await list.focus();
    await page.waitForTimeout(100);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("any-menu .any-menu-submenu")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("any-menu .any-menu-submenu")).toHaveCount(0);
  });

  test("exposes its documented CSS parts to ::part()", async ({ page }) => {
    await page.evaluate(() => {
      (document.querySelector("any-menu") as any).items = [
        { label: "New", icon: "text:+" },
        { separator: true },
        { label: "Open recent", items: [{ label: "Project A" }] },
      ];
    });
    await page.addStyleTag({
      content: [
        "list",
        "item",
        "itemLink",
        "icon",
        "label",
        "submenu",
        "separator",
      ]
        .map((part) => `any-menu::part(${part}) { outline: 3px solid rgb(1, 2, 3); }`)
        .join("\n"),
    });
    await expect(page.locator("any-menu .any-menu-separator")).toHaveCount(1);
    await page.locator("any-menu button.any-menu-item").filter({ hasText: "Open recent" }).click();
    await expect(page.locator("any-menu .any-menu-submenu")).toBeVisible();
    const parts = ["list", "item", "itemLink", "icon", "label", "submenu", "separator"];
    const outlined = await page.evaluate((names) => {
      const shadow = document.querySelector("any-menu").shadowRoot;
      return names.map((part) => {
        const element = shadow.querySelector(`[part~="${part}"]`);
        return element ? getComputedStyle(element).outlineColor : `${part}: missing`;
      });
    }, parts);
    expect(outlined).toEqual(parts.map(() => "rgb(1, 2, 3)"));
  });

  test("renders Iconify icons as inline SVG inside the shadow root", async ({ page }) => {
    const requested = await mockIconifyApi(page);
    await page.evaluate(() => {
      (document.querySelector("any-menu") as any).items = [
        { label: "New", icon: "fa-solid:file" },
        { label: "Open recent", icon: "fa-solid:history", items: [{ label: "Project A", icon: "fa-solid:folder" }] },
        { label: "Text", icon: "text:T" },
        { label: "Class", icon: "pi pi-check" },
      ];
    });
    const icons = page.locator("any-menu .any-menu-list > li .any-menu-icon");
    await expect(icons.nth(0).locator("svg")).toBeVisible();
    await expect(icons.nth(1).locator("svg")).toBeVisible();
    const box = await icons.nth(0).locator("svg").boundingBox();
    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
    // a text icon keeps its text, a class icon keeps its class and gets no SVG
    await expect(icons.nth(2)).toHaveText("T");
    await expect(icons.nth(3)).toHaveClass(/\bpi-check\b/);
    await expect(icons.nth(3).locator("svg")).toHaveCount(0);
    await expect(icons.nth(0)).not.toHaveClass(/iconify/);

    // the submenu items render theirs too
    await page.locator("any-menu button.any-menu-item").filter({ hasText: "Open recent" }).click();
    await expect(page.locator('any-menu .any-menu-submenu svg path[data-icon-name="folder"]')).toHaveCount(1);

    // a changed icon replaces the SVG, a removed one clears it
    await page.evaluate(() => {
      (document.querySelector("any-menu") as any).items = [
        { label: "New", icon: "fa-solid:plus" },
        { label: "Open recent", icon: "pi pi-clock" },
      ];
    });
    await expect(icons.nth(0).locator('path[data-icon-name="plus"]')).toHaveCount(1);
    await expect(icons.nth(1).locator("svg")).toHaveCount(0);
    expect(requested).toEqual(expect.arrayContaining(["fa-solid:file", "fa-solid:history", "fa-solid:folder", "fa-solid:plus"]));
  });
});
