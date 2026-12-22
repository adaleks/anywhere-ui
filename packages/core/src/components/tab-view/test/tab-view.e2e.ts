import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-tab-view", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-tab-view></any-tab-view>");

    await expect(page.locator("any-tab-view")).toHaveClass(/hydrated/);
  });

  test("follows the tabs pattern: aria-selected, one tab stop and arrow keys", async ({ page }) => {
    await page.setContent(`
      <any-tab-view>
        <any-tab-panel header="One">First</any-tab-panel>
        <any-tab-panel header="Two" disabled>Second</any-tab-panel>
        <any-tab-panel header="Three">Third</any-tab-panel>
      </any-tab-view>`);
    await expect(page.locator("any-tab-view")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (window as any).changes = [];
      document
        .querySelector("any-tab-view")
        .addEventListener("aOnTabChange", (event: CustomEvent) => (window as any).changes.push(event.detail.index));
    });
    const tabs = page.locator('any-tab-view [role="tab"]');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(0)).toHaveAttribute("tabindex", "0");
    await expect(tabs.nth(2)).toHaveAttribute("tabindex", "-1");
    await expect(tabs.nth(1)).toHaveAttribute("aria-disabled", "true");

    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(2)).toBeFocused();
    await expect(page.locator("any-tab-view")).toContainText("Third");
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    // a disabled tab never opens
    await tabs.nth(1).click({ force: true });
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    expect(await page.evaluate(() => (window as any).changes)).toEqual([2, 0, 2]);
  });
});
