import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const OPTIONS = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month", disabled: true },
  { label: "Year", value: "year" },
];

async function setup(page: any, props: Record<string, unknown> = {}) {
  await page.setContent('<any-select-button aria-label="Period"></any-select-button>');
  await expect(page.locator("any-select-button")).toHaveClass(/hydrated/);
  await page.evaluate((values) => {
    const select = document.querySelector("any-select-button") as any;
    Object.assign(select, values);
    (window as any).changes = [];
    select.addEventListener("valueChange", (event: any) => (window as any).changes.push(event.detail.value));
  }, { options: OPTIONS, ...props });
}

test.describe("any-select-button", () => {
  test("selects with the mouse and moves focus with the arrow keys", async ({ page }) => {
    await setup(page, { value: "week" });
    const select = page.locator("any-select-button");
    const buttons = select.getByRole("button");
    await expect(buttons).toHaveText(["Day", "Week", "Month", "Year"]);
    await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");

    await buttons.nth(0).click();
    await expect(buttons.nth(0)).toHaveAttribute("aria-pressed", "true");
    await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "false");

    // Tab lands on the selected option, arrows skip the disabled one and wrap.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(buttons.nth(0)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(buttons.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(buttons.nth(0)).toBeFocused();
    await page.keyboard.press("End");
    await expect(buttons.nth(3)).toBeFocused();
    await page.keyboard.press("Space");
    await expect(buttons.nth(3)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Enter");
    await expect(buttons.nth(3)).toHaveAttribute("aria-pressed", "false");

    expect(await page.evaluate(() => (window as any).changes)).toEqual(["day", "year", null]);
  });

  test("keeps a disabled group inert", async ({ page }) => {
    await setup(page, { value: "day", disabled: true });
    const select = page.locator("any-select-button");
    const buttons = select.getByRole("button");
    await expect(buttons.nth(1)).toBeDisabled();
    await buttons.nth(1).click({ force: true });
    await page.evaluate(() => (document.querySelector("any-select-button") as any).setFocus());
    await page.keyboard.press("Space");
    await expect(buttons.nth(0)).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => (window as any).changes)).toEqual([]);
  });

  test("fits a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await setup(page, { value: "day", options: OPTIONS.slice(0, 3) });
    const box = await page.locator("any-select-button").boundingBox();
    expect(box.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
