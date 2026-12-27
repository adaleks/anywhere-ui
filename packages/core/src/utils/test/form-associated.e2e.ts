import { expect } from "@playwright/test";
import { test } from "./playwright";

// The form controls are form-associated custom elements: they hand their value
// to the surrounding <form> through ElementInternals and add nothing to their
// light DOM (a framework owns it and compares it while hydrating SSR markup).
const FORM = `
  <form id="form">
    <any-checkbox name="agree" value="yes" checked></any-checkbox>
    <any-checkbox name="later" value="yes"></any-checkbox>
    <any-checkbox name="locked" value="yes" checked disabled></any-checkbox>
    <any-input-switch name="notify" checked></any-input-switch>
    <any-toggle-button name="bold" checked></any-toggle-button>
    <any-slider name="volume" value="40"></any-slider>
    <any-select-button name="period"></any-select-button>
    <any-dropdown name="city"></any-dropdown>
    <any-multiselect name="cities"></any-multiselect>
    <any-listbox name="color"></any-listbox>
    <any-autocomplete name="query"></any-autocomplete>
    <any-date-picker name="when"></any-date-picker>
    <any-date-picker name="stay" selection-mode="range"></any-date-picker>
    <any-radio-group name="size" value="m">
      <any-radio-button value="s" label="Small"></any-radio-button>
      <any-radio-button value="m" label="Medium"></any-radio-button>
    </any-radio-group>
  </form>
`;

const CITIES = [
  { label: "Belgrade", value: "bg" },
  { label: "Novi Sad", value: "ns" },
  { label: "Nis", value: "ni" },
];

const formData = (page) =>
  page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form"))));

test.describe("form-associated controls", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent(FORM);
    await page.evaluate((cities) => {
      const set = (selector: string, props: object) => Object.assign(document.querySelector(selector), props);
      set("any-select-button", { options: ["day", "week"], value: "week" });
      set("any-dropdown", { options: cities, value: "ns" });
      set("any-multiselect", { options: cities, value: ["bg", "ni"] });
      set("any-listbox", { options: cities, value: "bg" });
      set("any-autocomplete", { value: "Ada" });
      set("any-date-picker[name='when']", { value: new Date(2024, 5, 3) });
      set("any-date-picker[name='stay']", { value: [new Date(2024, 5, 1), new Date(2024, 5, 7)] });
    }, CITIES);
    for (const host of await page.locator("form > *").all()) {
      await expect(host).toHaveClass(/hydrated/);
    }
  });

  test("submit their values with the form and add nothing to the light DOM", async ({ page }) => {
    await expect.poll(() => formData(page)).toEqual({
      agree: "yes",
      later: "",
      notify: "true",
      bold: "true",
      volume: "40",
      period: "week",
      city: "ns",
      cities: "bg,ni",
      color: "bg",
      query: "Ada",
      size: "m",
      when: "2024-06-03",
      stay: "2024-06-01,2024-06-07",
    });
    // the disabled checkbox is left out; no hidden <input> in any host
    // (light DOM only: Playwright locators would also count the shadow inputs)
    expect(await page.evaluate(() => document.querySelector("form").querySelectorAll("input").length)).toBe(0);
  });

  test("update the form data when the user changes them", async ({ page }) => {
    await page.locator("any-checkbox[name='later'] .any-checkbox-box").click();
    await page.locator("any-radio-button[value='s']").click();
    const when = page.locator("any-date-picker[name='when']");
    await when.locator(".any-date-picker-input").click();
    await when.locator(".any-date-picker-day").filter({ hasText: /^15$/ }).first().click();
    await expect.poll(() => formData(page)).toMatchObject({ later: "yes", size: "s", when: "2024-06-15" });

    // disabling a control takes it out of the form data
    await page.evaluate(() => Object.assign(document.querySelector("any-slider"), { disabled: true }));
    await expect.poll(async () => "volume" in (await formData(page))).toBe(false);

    // so does a disabled <fieldset> around it
    await page.evaluate(() => {
      const fieldset = document.createElement("fieldset");
      fieldset.disabled = true;
      fieldset.append(document.querySelector("any-dropdown"));
      document.querySelector("form").append(fieldset);
    });
    await expect.poll(async () => "city" in (await formData(page))).toBe(false);
  });
});
