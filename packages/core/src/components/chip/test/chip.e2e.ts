import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-chip", () => {
  test("removes a chip with the mouse and the keyboard", async ({ page }) => {
    await page.setContent(`
      <button id="before">Before</button>
      <any-chip id="vue" label="Vue" removable></any-chip>
      <any-chip id="react" label="React" removable></any-chip>
    `);
    await expect(page.locator("#vue")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (window as any).removed = [];
      document.addEventListener("aOnRemove", (event: any) => (window as any).removed.push(event.detail.label));
    });

    await page.getByRole("button", { name: "Remove Vue" }).click();
    await expect(page.locator("#vue")).toBeHidden();

    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    const remove = page.getByRole("button", { name: "Remove React" });
    await expect(remove).toBeFocused();
    await page.keyboard.press("Backspace");
    await expect(page.locator("#react")).toBeHidden();
    expect(await page.evaluate(() => (window as any).removed)).toEqual(["Vue", "React"]);
  });

  test("keeps a disabled chip", async ({ page }) => {
    await page.setContent(`
      <button id="before">Before</button>
      <any-chip label="Locked" removable disabled></any-chip>
      <button id="after">After</button>
    `);
    await expect(page.locator("any-chip")).toHaveClass(/hydrated/);
    await page.getByRole("button", { name: "Remove Locked" }).click({ force: true });
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    // The remove button of a disabled chip is skipped in the tab order.
    await expect(page.locator("#after")).toBeFocused();
    await expect(page.locator("any-chip")).toBeVisible();
  });

  test("wraps chips and truncates long labels at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await page.setContent(`
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem">
        <any-chip label="A very long label that does not fit on a small phone screen" removable></any-chip>
        <any-chip label="Short" icon="fa-solid:user"></any-chip>
      </div>
    `);
    await expect(page.locator("any-chip").first()).toHaveClass(/hydrated/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.getByRole("button", { name: /Remove A very long label/ })).toBeVisible();
  });

  test("shows removable chips in a MultiSelect", async ({ page }) => {
    await page.setContent(`<any-multiselect display="chip" style="width: 18rem"></any-multiselect>`);
    await expect(page.locator("any-multiselect")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      const multiselect = document.querySelector("any-multiselect") as any;
      multiselect.options = [
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Angular", value: "angular" },
      ];
      multiselect.value = ["react", "vue", "angular"];
    });
    const multiselect = page.locator("any-multiselect");
    await expect(multiselect.locator("any-chip")).toHaveCount(3);

    // Removing a chip does not open the panel.
    await multiselect.getByRole("button", { name: "Remove Vue" }).click();
    await expect(multiselect.locator("any-chip")).toHaveCount(2);
    expect(await page.evaluate(() => (document.querySelector("any-multiselect") as any).isOpened)).toBe(false);

    // Backspace in the focused field removes the last chip.
    await page.evaluate(() =>
      (document.querySelector("any-multiselect") as any).shadowRoot.querySelector("input").focus()
    );
    await page.keyboard.press("Backspace");
    await expect(multiselect.locator("any-chip")).toHaveCount(1);
    expect(await page.evaluate(() => (document.querySelector("any-multiselect") as any).value)).toEqual(["react"]);
  });
});
