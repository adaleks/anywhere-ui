import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("listbox-keyboard", () => {
  test("selects with the keyboard and shows the state", async ({ page }) => {
    await page.setContent("<listbox-keyboard></listbox-keyboard>");
    const demo = page.locator("listbox-keyboard");
    await expect(demo).toHaveClass(/hydrated/);
    const list = demo.locator("any-listbox .any-listbox-list-wrapper");
    await expect(list).toHaveAttribute("aria-label", "Cities");
    await list.focus();
    await page.keyboard.press("ArrowDown"); // Berlin is disabled: Lisbon
    await page.keyboard.press(" ");
    await expect(demo.locator(".listbox-keyboard-state")).toHaveText("Selected: BEG, LIS");
  });
});
