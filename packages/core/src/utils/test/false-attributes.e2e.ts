import { expect } from "@playwright/test";
import { test } from "./playwright";

/**
 * #446: a boolean prop that defaults to true on a form-associated component is turned off by the
 * attribute "false" (Stencil alone reads every attribute string of such an element as true).
 */
const CASES: [tag: string, prop: string, attributes?: string][] = [
  ["any-autocomplete", "filter"],
  ["any-date-picker", "showButtonBar"],
  ["any-dropdown", "autoZIndex"],
  ["any-input-mask", "autoClear", 'mask="999"'],
  ["any-input-number", "format"],
  ["any-input-number", "allowEmpty"],
  ["any-input-number", "useGrouping"],
  ["any-listbox", "metaKeySelection"],
  ["any-listbox", "showToggleAll"],
  ["any-multiselect", "checkbox"],
  ["any-multiselect", "filter"],
  ["any-multiselect", "showToggleAll"],
  ["any-select-button", "allowEmpty"],
  ["any-rating", "cancel"],
];

const attributeOf = (prop: string) => prop.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

test.describe("boolean attributes of form controls", () => {
  test('the attribute "false" turns a default-true prop off, at load and later; a property set wins', async ({ page }) => {
    const markup = CASES.map(([tag, prop, attributes = ""], index) => `<${tag} id="c${index}" ${attributeOf(prop)}="false" ${attributes}></${tag}>`).join("");
    const later = CASES.map(([tag, , attributes = ""], index) => `<${tag} id="l${index}" ${attributes}></${tag}>`).join("");
    await page.setContent(`<form>${markup}${later}</form>`);
    for (const host of await page.locator("form > *").all()) await expect(host).toHaveClass(/hydrated/);

    const values = (prefix: string) =>
      page.evaluate(
        ([cases, prefix]) => cases.map(([, prop], index) => (document.getElementById(`${prefix}${index}`) as any)[prop]),
        [CASES, prefix] as const,
      );
    // at load
    expect(await values("c")).toEqual(CASES.map(() => false));
    // without the attribute the default stays
    expect(await values("l")).toEqual(CASES.map(() => true));

    // a later attribute "false"
    await page.evaluate(
      ([cases]) =>
        cases.forEach(([, prop], index) =>
          document.getElementById(`l${index}`)!.setAttribute(prop.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`), "false"),
        ),
      [CASES] as const,
    );
    await expect.poll(() => values("l")).toEqual(CASES.map(() => false));

    // a property set (a framework binding) keeps its value next to the attribute
    await page.evaluate(([cases]) => cases.forEach(([, prop], index) => ((document.getElementById(`c${index}`) as any)[prop] = true)), [CASES] as const);
    await page.waitForTimeout(50);
    expect(await values("c")).toEqual(CASES.map(() => true));
  });

  test('use-grouping="false" shows the number without separators', async ({ page }) => {
    await page.setContent(`
      <any-input-number id="grouped" value="1234567"></any-input-number>
      <any-input-number id="plain" value="1234567" use-grouping="false"></any-input-number>`);
    await expect(page.locator("#plain")).toHaveClass(/hydrated/);
    await expect(page.locator("#grouped input")).toHaveValue("1,234,567");
    await expect(page.locator("#plain input")).toHaveValue("1234567");
  });

  test('cancel="false" keeps the rating when its star is picked again', async ({ page }) => {
    await page.setContent(`<any-rating id="rating" value="3" cancel="false"></any-rating>`);
    await expect(page.locator("#rating")).toHaveClass(/hydrated/);
    await page.locator("#rating [role='radio']").nth(2).click();
    await expect(page.locator("#rating")).toHaveJSProperty("value", 3);
  });
});
