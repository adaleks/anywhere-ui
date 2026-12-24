import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];

async function setup(page: any, props: Record<string, unknown> = {}) {
  await page.setContent("<any-autocomplete></any-autocomplete>");
  await expect(page.locator("any-autocomplete")).toHaveClass(/hydrated/);
  await page.evaluate((values) => {
    const autocomplete = document.querySelector("any-autocomplete") as any;
    Object.assign(autocomplete, values);
  }, { options: OPTIONS, ...props });
}

test.describe("any-autocomplete", () => {
  test("filters suggestions and selects an option", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");
    const events: any[] = [];
    await page.exposeFunction("recordValue", (value: any) => events.push(value));
    await page.evaluate(() => {
      document
        .querySelector("any-autocomplete")
        .addEventListener("valueChange", (event: any) => {
          (window as any).recordValue(event.detail);
        });
    });

    await input.fill("vu");
    await expect(autocomplete.locator(".any-listbox-item")).toHaveCount(1);
    await autocomplete.locator(".any-listbox-item").click();

    await expect(input).toHaveValue("Vue");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
    expect(events).toEqual(["vue"]);
  });

  test("selects with the keyboard and closes on Escape", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");

    await input.fill("a");
    await input.press("ArrowDown");
    await input.press("ArrowDown");
    await input.press("Enter");

    await expect(input).toHaveValue("Angular");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();

    await input.fill("v");
    await input.press("Escape");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
  });

  test("commits custom values", async ({ page }) => {
    await setup(page, { allowCustom: true });
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");

    await input.fill("Custom value");
    await input.press("Enter");
    await expect(input).toHaveValue("Custom value");
  });

  test("blocks opening when disabled", async ({ page }) => {
    await setup(page, { disabled: true });
    const disabled = page.locator("any-autocomplete");
    await expect(disabled.locator(".any-autocomplete-input")).toBeDisabled();
    await disabled.locator(".any-autocomplete-input").click({ force: true });
    await expect(disabled.locator(".any-autocomplete-panel")).toBeHidden();
  });

  test("emits the typed query", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const queries: string[] = [];
    await page.exposeFunction("recordQuery", (query: string) => queries.push(query));
    await page.evaluate(() => {
      document
        .querySelector("any-autocomplete")
        .addEventListener("aOnQuery", (event: any) => {
          (window as any).recordQuery(event.detail.query);
        });
    });

    await autocomplete.locator(".any-autocomplete-input").fill("sv");
    await expect.poll(() => queries).toEqual(["sv"]);
  });

  test("a value set from code emits nothing; picking the current option closes the panel", async ({ page }) => {
    await setup(page);
    const autocomplete = page.locator("any-autocomplete");
    const input = autocomplete.locator(".any-autocomplete-input");
    await page.evaluate(() => {
      (window as any).values = [];
      document
        .querySelector("any-autocomplete")!
        .addEventListener("valueChange", (event: any) => (window as any).values.push(event.detail));
      (document.querySelector("any-autocomplete") as any).value = "vue";
    });
    await expect(input).toHaveValue("Vue");
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);

    await input.fill("v");
    const vue = autocomplete.locator('.any-listbox-item[aria-label="Vue"]');
    await expect(vue).toBeVisible();
    await vue.click();
    await expect(input).toHaveValue("Vue");
    await expect(autocomplete.locator(".any-autocomplete-panel")).toBeHidden();
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);
  });
});
