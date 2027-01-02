import { expect } from "@playwright/test";
import { test } from "./playwright";

/**
 * #382 named the CSS parts after the Pass Through sections; 1.0.0 removed the old any-*
 * aliases (#386): the part name styles the element and the old alias reaches nothing.
 * `path` walks from the page into the shadow roots: every selector but the last is a
 * shadow host, the last one is the element with the part.
 */
const CASES: { html: string; rule: string; part: string; alias: string; path: string[] }[] = [
  { html: `<any-button label="Save"></any-button>`, rule: "any-button", part: "root", alias: "any-button", path: ["any-button", '[part~="root"]'] },
  { html: `<any-button label="Save"></any-button>`, rule: "any-button", part: "label", alias: "any-button-label", path: ["any-button", '[part~="label"]'] },
  { html: `<any-button label="Save"></any-button>`, rule: "any-button", part: "ink", alias: "any-ink", path: ["any-button", "any-ripple-effect", '[part~="ink"]'] },
  { html: `<any-badge value="3"></any-badge>`, rule: "any-badge", part: "badge", alias: "any-badge", path: ["any-badge", '[part~="badge"]'] },
  { html: `<any-checkbox></any-checkbox>`, rule: "any-checkbox", part: "box", alias: "any-checkbox-box", path: ["any-checkbox", '[part~="box"]'] },
  { html: `<any-checkbox checked></any-checkbox>`, rule: "any-checkbox", part: "boxChecked", alias: "any-checkbox-box-highlight", path: ["any-checkbox", '[part~="box"]'] },
  { html: `<any-dropdown></any-dropdown>`, rule: "any-dropdown", part: "root", alias: "any-dropdown", path: ["any-dropdown", '.any-dropdown[part~="root"]'] },
  { html: `<any-ripple-effect></any-ripple-effect>`, rule: "any-ripple-effect", part: "ink", alias: "any-ink", path: ["any-ripple-effect", '[part~="ink"]'] },
  { html: `<any-tab-view><any-tab-panel header="One">1</any-tab-panel></any-tab-view>`, rule: "any-tab-view", part: "ink", alias: "any-ink", path: ["any-tab-view", "any-ripple-effect", '[part~="ink"]'] },
];

/** The outline color of the element at `path`, or why it is missing. */
const outlineAt = (page: any, path: string[]) =>
  page.evaluate((selectors: string[]) => {
    let scope: Document | ShadowRoot = document;
    for (const [index, selector] of selectors.entries()) {
      const element = scope.querySelector(selector);
      if (!element) return `missing: ${selector}`;
      if (index === selectors.length - 1) return getComputedStyle(element).outlineColor;
      scope = element.shadowRoot;
      if (!scope) return `no shadow root: ${selector}`;
    }
  }, path);

test.describe("CSS parts (#382, #386)", () => {
  for (const { html, rule, part, alias, path } of CASES) {
    test(`${rule}::part(${part}) styles the element, the removed ::part(${alias}) does not`, async ({ page }) => {
      await page.setContent(html);
      await expect(page.locator(path[0]).first()).toHaveClass(/hydrated/);
      // the removed alias first: it must not style the element once the page has settled
      const old = await page.addStyleTag({ content: `${rule}::part(${alias}) { outline: 3px solid rgb(4, 5, 6); }` });
      const style = await page.addStyleTag({ content: `${rule}::part(${part}) { outline: 3px solid rgb(1, 2, 3); }` });
      await expect.poll(() => outlineAt(page, path), { message: `::part(${part})` }).toBe("rgb(1, 2, 3)");
      await style.evaluate((element: HTMLElement) => element.remove());
      await expect.poll(() => outlineAt(page, path), { message: `::part(${alias})` }).not.toMatch(/rgb\((1, 2, 3|4, 5, 6)\)|^missing|^no shadow/);
      await old.evaluate((element: HTMLElement) => element.remove());
    });
  }

  test("InputText renders the input part without the removed any-inputtext, and InputNumber forwards it", async ({ page }) => {
    await page.setContent(`<any-input-text></any-input-text><any-input-number value="1"></any-input-number>`);
    await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);
    const input = page.locator("body > any-input-text input");
    await expect(input).toHaveAttribute("part", /(^| )input( |$)/);
    await expect(input).not.toHaveAttribute("part", /any-inputtext/);
    await expect(page.locator("any-input-number any-input-text")).toHaveAttribute(
      "exportparts",
      "wrapper, label, inputHolder, input, fieldStart, fieldEnd"
    );
    // it reaches the page through both shadow roots
    const styled = await page.evaluate(() => {
      const style = document.createElement("style");
      style.textContent = "any-input-text::part(input), any-input-number::part(input) { outline: 3px solid rgb(1, 2, 3); }";
      document.head.append(style);
      const input = (host: string) => {
        const element = document.querySelector(host)!.shadowRoot!;
        const field = element.querySelector("any-input-text")?.shadowRoot ?? element;
        return getComputedStyle(field.querySelector("input")!).outlineColor;
      };
      return [input("body > any-input-text"), input("any-input-number")];
    });
    expect(styled).toEqual(["rgb(1, 2, 3)", "rgb(1, 2, 3)"]);
  });

  test("Dropdown adds rootFocused while focused, without the removed any-dropdown-focused", async ({ page }) => {
    await page.setContent(`<any-dropdown></any-dropdown>`);
    const dropdown = page.locator("any-dropdown");
    await expect(dropdown).toHaveClass(/hydrated/);
    const root = dropdown.locator('.any-dropdown[part~="root"]');
    await expect(root).not.toHaveAttribute("part", /rootFocused/);
    await root.focus();
    await expect(root).toHaveAttribute("part", /(^| )rootFocused( |$)/);
    await expect(root).not.toHaveAttribute("part", /any-dropdown/);
    await root.blur();
    await expect(root).not.toHaveAttribute("part", /rootFocused|any-dropdown-focused/);
    await expect(root).toHaveAttribute("part", /(^| )root( |$)/);
  });

  test("Listbox forwards the checkbox box, boxChecked and ink parts of its options", async ({ page }) => {
    await page.setContent(`<any-listbox multiple checkbox></any-listbox>`);
    const listbox = page.locator("any-listbox");
    await expect(listbox).toHaveClass(/hydrated/);
    await listbox.evaluate((element: any) => {
      element.options = [{ label: "One", value: 1 }, { label: "Two", value: 2 }];
      element.value = [1];
    });
    // the checkbox of the first option (the header's select-all one forwards nothing)
    const first = ["any-listbox", 'any-checkbox[id^="cb"]', '[part~="box"]'];
    const ink = ["any-listbox", "any-ripple-effect", '[part~="ink"]'];
    await expect.poll(() => outlineAt(page, first)).not.toMatch(/^missing/);
    for (const [name, path] of [
      ["box", first],
      ["boxChecked", first],
      ["ink", ink],
    ] as [string, string[]][]) {
      const style = await page.addStyleTag({ content: `any-listbox::part(${name}) { outline: 3px solid rgb(1, 2, 3); }` });
      await expect.poll(() => outlineAt(page, path), { message: `any-listbox::part(${name})` }).toBe("rgb(1, 2, 3)");
      await style.evaluate((element: HTMLElement) => element.remove());
    }
  });
});
