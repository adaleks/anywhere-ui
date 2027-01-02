import { expect } from "@playwright/test";
import { test } from "./playwright";

// #388: the components read the public seed tokens, so overriding a seed on :root
// restyles them without touching a component token.
const SEED = "rgb(15, 118, 110)"; // #0f766e

const markup = `
  <link rel="stylesheet" href="/build/anywhere-ui.css">
  <any-button label="Save"></any-button>
  <any-checkbox label="Remember me"></any-checkbox>
  <any-dropdown placeholder="City"></any-dropdown>
  <any-date-picker inline></any-date-picker>
  <any-data-table></any-data-table>
`;

/** Adds a stylesheet after the AnywhereUI one, as the Theming page tells apps to. */
const override = (page: any, css: string) =>
  page.evaluate((content: string) => {
    const style = document.createElement("style");
    style.textContent = content;
    document.body.appendChild(style);
  }, css);

/** The colors that follow the primary seed in each component. */
const colors = (page: any) =>
  page.evaluate(() => {
    const shadow = (tag: string, selector: string) =>
      document.querySelector(tag)!.shadowRoot!.querySelector(selector) as HTMLElement;
    // the focus color is derived (hsl(from ...)), so resolve it through a probe
    const probe = document.createElement("span");
    probe.style.color = "var(--focusOutlineColor)";
    document.body.appendChild(probe);
    const focus = getComputedStyle(probe).color;
    probe.remove();
    return {
      button: getComputedStyle(shadow("any-button", "button")).backgroundColor,
      checkbox: getComputedStyle(shadow("any-checkbox", ".any-checkbox-box")).backgroundColor,
      dropdown: getComputedStyle(shadow("any-dropdown", ".any-dropdown")).borderColor,
      focus,
      datePicker: getComputedStyle(shadow("any-date-picker", ".any-date-picker-day-selected")).backgroundColor,
      dataTable: getComputedStyle(shadow("any-data-table", ".any-data-table-sort-arrow-active")).color,
    };
  });

test.describe("seed tokens", () => {
  test("overriding the primary seed on :root restyles the components", async ({ page }) => {
    await page.setContent(markup);
    for (const tag of ["any-button", "any-checkbox", "any-dropdown", "any-date-picker", "any-data-table"]) {
      // the page's own element: a DatePicker has buttons and lists of the kit inside
      await expect(page.locator(tag).first()).toHaveClass(/hydrated/);
    }
    await page.evaluate(() => {
      const set = (tag: string, props: Record<string, unknown>) => Object.assign(document.querySelector(tag)!, props);
      set("any-checkbox", { checked: true });
      set("any-date-picker", { value: new Date(2026, 5, 15) });
      set("any-data-table", {
        columns: [{ field: "name", header: "Name", sortable: true }],
        value: [{ name: "Belgrade" }, { name: "Amsterdam" }],
        sortField: "name",
      });
    });
    await expect(page.locator("any-date-picker .any-date-picker-day-selected")).toHaveCount(1);
    await expect(page.locator("any-data-table .any-data-table-sort-arrow-active")).toHaveCount(1);

    const before = await colors(page);
    expect(before.button).toBe("rgb(143, 0, 255)"); // the default theme's #8f00ff

    // hover the dropdown: its border is the primary color there
    await page.locator("any-dropdown").first().hover();
    await override(page, ":root { --any-primary-500: #0f766e; }");

    await expect.poll(async () => (await colors(page)).button).toBe(SEED);
    const after = await colors(page);
    expect(after.checkbox).toBe(SEED);
    expect(after.dropdown).toBe(SEED);
    expect(after.datePicker).toBe(SEED);
    expect(after.dataTable).toBe(SEED);
    // derived from the seed: the focus color follows it too
    expect(after.focus).not.toBe(before.focus);
  });

  test("the older token names keep reading the seeds", async ({ page }) => {
    await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css"><span id="probe"></span>`);
    await override(page, ":root { --any-primary-500: #0f766e; --any-border: #123456; --any-radius: 7px; --any-text: #222222; }");
    const legacy = await page.evaluate(() => {
      const probe = document.querySelector("#probe") as HTMLElement;
      const read = (property: string, value: string) => {
        probe.style.setProperty(property, value);
        return getComputedStyle(probe).getPropertyValue(property);
      };
      return {
        primaryColor: read("color", "var(--primaryColor)"),
        primaryDash: read("background-color", "var(--primary-color)"),
        surfaceBorder: read("border-top-color", "var(--surface-border)"),
        borderRadius: read("border-top-left-radius", "var(--borderRadius)"),
        textColor: read("outline-color", "var(--textColor)"),
      };
    });
    expect(legacy).toEqual({
      primaryColor: SEED,
      primaryDash: SEED,
      surfaceBorder: "rgb(18, 52, 86)",
      borderRadius: "7px",
      textColor: "rgb(34, 34, 34)",
    });
  });
});
