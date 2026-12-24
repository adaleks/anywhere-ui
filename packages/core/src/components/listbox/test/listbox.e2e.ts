import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

// Desktop: the WAI-ARIA listbox pattern (#306) — the list is one tab stop,
// aria-activedescendant points at the active option, arrows/Home/End/type-ahead
// move it (skipping disabled options) and Space/Enter select.

const CITIES = [
  { label: "Belgrade", value: "bg" },
  { label: "Novi Sad", value: "ns", disabled: true },
  { label: "Nis", value: "ni" },
  { label: "Kragujevac", value: "kg" },
  { label: "Subotica", value: "su" },
];

const setup = async (page: Page, attrs = "", props: Record<string, any> = {}) => {
  await page.setContent(`
    <button id="before">before</button>
    <any-listbox id="city" ${attrs}></any-listbox>
    <button id="after">after</button>
  `);
  await page.evaluate(
    ({ options, props }) => {
      (window as any).values = [];
      const listbox = document.querySelector("any-listbox") as any;
      Object.assign(listbox, { options, ...props });
      listbox.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      );
    },
    { options: CITIES, props }
  );
  await expect(page.locator("any-listbox")).toHaveClass(/hydrated/);
  await expect(page.locator("#city .any-listbox-item")).toHaveCount(CITIES.length);
};

const list = (page: Page) => page.locator("#city .any-listbox-list-wrapper");
/** Label of the option aria-activedescendant points at. */
const active = (page: Page) =>
  page.locator("any-listbox").evaluate((host) => {
    const id = host.shadowRoot!.querySelector("[role=listbox]")!.getAttribute("aria-activedescendant");
    return id ? host.shadowRoot!.getElementById(id)?.getAttribute("aria-label") : null;
  });
const values = (page: Page) => page.evaluate(() => (window as any).values);
const tabIntoList = async (page: Page) => {
  await page.locator("#before").focus();
  await page.keyboard.press("Tab");
  await expect(list(page)).toBeFocused();
};

test.describe("any-listbox keyboard", () => {
  test("is one tab stop with listbox and option roles", async ({ page }) => {
    await setup(page, `aria-label="Cities"`);
    await expect(list(page)).toHaveAttribute("role", "listbox");
    await expect(list(page)).toHaveAttribute("aria-label", "Cities");
    await expect(page.locator("#city [role=option]")).toHaveCount(CITIES.length);
    await expect(page.locator('#city [aria-label="Novi Sad"]')).toHaveAttribute("aria-disabled", "true");

    await tabIntoList(page);
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("navigates and selects with the keyboard only, skipping disabled options", async ({ page }) => {
    await setup(page);
    await tabIntoList(page);
    await expect.poll(() => active(page)).toBe("Belgrade");
    // The active option shows the focus ring.
    await expect(page.locator('#city [aria-label="Belgrade"]')).toHaveClass(/any-listbox-item-focus/);

    await page.keyboard.press("ArrowDown");
    await expect.poll(() => active(page)).toBe("Nis");
    await page.keyboard.press("Enter");
    await expect(page.locator('#city [aria-label="Nis"]')).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("End");
    await expect.poll(() => active(page)).toBe("Subotica");
    await page.keyboard.press(" ");
    await expect(page.locator('#city [aria-label="Subotica"]')).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect.poll(() => active(page)).toBe("Belgrade");
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => active(page)).toBe("Belgrade");

    await page.keyboard.type("k");
    await expect.poll(() => active(page)).toBe("Kragujevac");
    await page.keyboard.press("Enter");
    expect(await values(page)).toEqual(["ni", "su", "kg"]);

    // Space did not scroll the page and the focus stayed on the list.
    await expect(list(page)).toBeFocused();
  });

  test("starts from the selected option and remembers a clicked one", async ({ page }) => {
    await setup(page, "", { value: "kg" });
    await tabIntoList(page);
    await expect.poll(() => active(page)).toBe("Kragujevac");

    await page.locator('#city [aria-label="Nis"]').click();
    await expect.poll(() => active(page)).toBe("Nis");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => active(page)).toBe("Kragujevac");
  });

  test("toggles a multiple selection with Space", async ({ page }) => {
    await setup(page, "", { multiple: true, checkbox: true });
    await expect(list(page)).toHaveAttribute("aria-multiselectable", "true");
    // The header's select-all checkbox is the tab stop before the list.
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(list(page)).toBeFocused();
    await page.keyboard.press(" ");
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => active(page)).toBe("Nis");
    await page.keyboard.press(" ");
    expect(await values(page)).toEqual([["bg"], ["bg", "ni"]]);
    await page.keyboard.press("Home");
    await expect.poll(() => active(page)).toBe("Belgrade");
    await page.keyboard.press(" ");
    expect(await values(page)).toEqual([["bg"], ["bg", "ni"], ["ni"]]);
    // The row checkboxes are no tab stops: Tab leaves the list.
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("the filter hands the arrows to the list", async ({ page }) => {
    await setup(page, "filter");
    await page.locator("#city .any-listbox-header input").fill("s");
    await expect(page.locator("#city .any-listbox-item")).toHaveCount(3); // Novi Sad, Nis, Subotica
    await page.keyboard.press("ArrowDown");
    await expect(list(page)).toBeFocused();
    await expect.poll(() => active(page)).toBe("Nis"); // Novi Sad is disabled
    await page.keyboard.press("Enter");
    expect(await values(page)).toEqual(["ni"]);
  });

  test("a disabled listbox is skipped and selects nothing", async ({ page }) => {
    await setup(page, "disabled");
    await expect(list(page)).toHaveAttribute("aria-disabled", "true");
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await page.locator('#city [aria-label="Nis"]').click({ force: true });
    expect(await values(page)).toEqual([]);
  });

  test("keyboard works in a virtual list", async ({ page }) => {
    const many = Array.from({ length: 200 }, (_, i) => ({ label: `City ${i}`, value: i }));
    await page.setContent(`<button id="before">before</button><any-listbox id="city" virtual-scroll scroller-height="200px"></any-listbox>`);
    await page.evaluate((options) => {
      (window as any).values = [];
      const listbox = document.querySelector("any-listbox") as any;
      listbox.options = options;
      listbox.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      );
    }, many);
    await expect(page.locator('#city .any-listbox-item[aria-label="City 0"]')).toBeVisible();
    await tabIntoList(page);
    await page.keyboard.press("End");
    await expect.poll(() => active(page)).toBe("City 199");
    // The active row was scrolled into view and is marked.
    const last = page.locator('#city .any-listbox-item[aria-label="City 199"]');
    await expect(last).toBeInViewport();
    await expect(last).toHaveClass(/any-listbox-item-focus/);
    await expect(last).toHaveAttribute("role", "option");
    await page.keyboard.press("Enter");
    expect(await values(page)).toEqual([199]);
  });
});
