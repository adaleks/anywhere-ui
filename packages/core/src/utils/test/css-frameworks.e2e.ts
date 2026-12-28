import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { appTest, test } from "./playwright";

/**
 * The Bootstrap 5.3 and Bulma 1.x bridges (#390): with the framework's CSS and
 * `@anywhere-ui/core/css/bootstrap.css` / `bulma.css` loaded, a Button, an
 * InputText and a Dropdown look like the framework's own button, input and
 * select (primary color, radius, font, field colors) and follow its dark mode.
 * Each component is compared with the native element of the framework on the
 * same page, so the tests do not hard-code the framework's palette.
 */

const coreDir = resolve(__dirname, "../../..");
const requireFromCore = createRequire(resolve(coreDir, "package.json"));
const read = (path: string) => readFileSync(path, "utf8");
const BOOTSTRAP = read(requireFromCore.resolve("bootstrap/dist/css/bootstrap.min.css"));
const BULMA = read(requireFromCore.resolve("bulma/css/bulma.min.css"));
const bridge = (name: string) => read(resolve(coreDir, `css/${name}.css`));

const style = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

const COMPONENTS = `
  <any-button label="Save"></any-button>
  <any-input-text placeholder="Name"></any-input-text>
  <any-dropdown placeholder="City"></any-dropdown>`;

const load = async (page: Page, frameworkCss: string, bridgeCss: string, native: string) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(
    `<style>${frameworkCss}</style>
     <link rel="stylesheet" href="/build/anywhere-ui.css">
     <style>${bridgeCss}</style>
     <style>
       /* the frameworks' own transitions ignore reduced motion: a native element
          read right after a theme change would be halfway there */
       #native * { transition: none !important; }
     </style>
     <div id="native">${native}</div>
     ${COMPONENTS}`
  );
  for (const element of await page.locator("any-button, any-input-text, any-dropdown").all()) {
    await expect(element).toHaveClass(/hydrated/);
  }
  await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--any-primary-500") !== "");
};

/** An app stylesheet after the framework's (addStyleTag would put it in <head>, before it). */
const appStyle = (page: Page, css: string) =>
  page.evaluate((text) => {
    const element = document.createElement("style");
    element.textContent = text;
    document.body.append(element);
  }, css);

const part = (page: Page, tag: string, name: string) => page.locator(`${tag} >> [part~="${name}"]`).first();

/** Every compared property of a component part equals the native element's. */
const expectLike = async (component: Locator, native: Locator, properties: string[]) => {
  for (const property of properties) {
    await expect.poll(() => style(component, property), { message: property }).toBe(await style(native, property));
  }
};

/** Button, InputText and Dropdown against the framework's button, input and select. */
const expectFrameworkLook = async (page: Page, selectors: { button: string; input: string; select: string }) => {
  const button = page.locator(selectors.button);
  const input = page.locator(selectors.input);
  const select = page.locator(selectors.select);
  const font = await style(page.locator("body"), "font-family");

  await expectLike(part(page, "any-button", "root"), button, ["background-color", "color", "border-top-left-radius"]);
  await expect.poll(() => style(part(page, "any-button", "root"), "font-family")).toBe(font);
  // the field's text color is left out: Bulma writes it with --bulma-text-strong,
  // AnywhereUI with the shared text token
  await expectLike(part(page, "any-input-text", "input"), input, ["background-color", "border-top-color", "border-top-left-radius"]);
  await expect.poll(() => style(part(page, "any-input-text", "input"), "font-family")).toBe(font);
  await expectLike(part(page, "any-dropdown", "root"), select, ["background-color", "border-top-color", "border-top-left-radius"]);
};

test.describe("Bootstrap 5.3 bridge", () => {
  const NATIVE = `
    <button class="btn btn-primary">Save</button>
    <input class="form-control" placeholder="Name">
    <select class="form-select"><option>City</option></select>`;
  const SELECTORS = { button: "#native .btn-primary", input: "#native .form-control", select: "#native .form-select" };

  test("Button, InputText and Dropdown follow Bootstrap's theme and data-bs-theme", async ({ page }) => {
    await load(page, BOOTSTRAP, bridge("bootstrap"), NATIVE);
    await expectFrameworkLook(page, SELECTORS);
    await expect.poll(() => style(part(page, "any-button", "root"), "background-color")).toBe("rgb(13, 110, 253)");

    await page.evaluate(() => document.documentElement.setAttribute("data-bs-theme", "dark"));
    await expect.poll(() => style(page.locator("body"), "background-color")).toBe("rgb(33, 37, 41)");
    await expectFrameworkLook(page, SELECTORS);
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "background-color")).toBe("rgb(33, 37, 41)");

    await page.evaluate(() => document.documentElement.removeAttribute("data-bs-theme"));
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "background-color")).toBe("rgb(255, 255, 255)");
  });

  test("an app's own --bs-primary and radius reach the components", async ({ page }) => {
    await load(page, BOOTSTRAP, bridge("bootstrap"), NATIVE);
    await appStyle(page, ":root { --bs-primary: #6f42c1; --bs-border-radius: 1rem; }");
    await expect.poll(() => style(part(page, "any-button", "root"), "background-color")).toBe("rgb(111, 66, 193)");
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "border-top-left-radius")).toBe("16px");
  });
});

test.describe("Bulma 1.x bridge", () => {
  const NATIVE = `
    <button class="button is-primary">Save</button>
    <input class="input" placeholder="Name">
    <div class="select"><select><option>City</option></select></div>`;
  const SELECTORS = { button: "#native .button.is-primary", input: "#native .input", select: "#native .select select" };
  const scheme = (page: Page) => style(page.locator("html"), "color-scheme");

  test("Button, InputText and Dropdown follow Bulma's theme and its dark modes", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await load(page, BULMA, bridge("bulma"), NATIVE);
    await expectFrameworkLook(page, SELECTORS);
    expect(await scheme(page)).toBe("light");
    const lightField = await style(part(page, "any-dropdown", "root"), "background-color");

    // the system preference
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "background-color")).not.toBe(lightField);
    await expectFrameworkLook(page, SELECTORS);
    expect(await scheme(page)).toBe("dark");

    // data-theme="light" wins over the system preference, "dark" and .theme-dark over light
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "background-color")).toBe(lightField);
    expect(await scheme(page)).toBe("light");
    await page.emulateMedia({ colorScheme: "light" });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await expect.poll(() => style(part(page, "any-dropdown", "root"), "background-color")).not.toBe(lightField);
    await expectFrameworkLook(page, SELECTORS);
    expect(await scheme(page)).toBe("dark");
    await page.evaluate(() => {
      document.documentElement.removeAttribute("data-theme");
      document.documentElement.classList.add("theme-dark");
    });
    await expectFrameworkLook(page, SELECTORS);
    expect(await scheme(page)).toBe("dark");
  });

  test("an app's own Bulma primary and radius reach the components", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await load(page, BULMA, bridge("bulma"), NATIVE);
    await appStyle(page, ":root { --bulma-primary-h: 271deg; --bulma-primary-s: 50%; --bulma-primary-l: 50%; --bulma-radius: 1rem; }");
    await expectFrameworkLook(page, SELECTORS);
    await expect.poll(() => style(part(page, "any-button", "root"), "background-color")).toBe("rgb(130, 64, 191)");
  });
});

appTest.describe("CSS frameworks page (showcase)", () => {
  appTest("the Bootstrap and Bulma samples follow the showcase's dark mode", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.addInitScript(() => localStorage.setItem("anywhereTheme", "anywhere-default-dark-violet"));
    await page.goto("/css-frameworks");
    const samples = [
      { id: "#bootstrap-sample", attribute: "data-bs-theme", button: ".btn-primary" },
      { id: "#bulma-sample", attribute: "data-theme", button: ".button.is-primary:not(.is-outlined)" },
    ];

    for (const sample of samples) {
      const frameElement = page.locator(sample.id);
      await frameElement.scrollIntoViewIfNeeded();
      // revealed once it has the showcase's mode, already dark
      await expect(frameElement).toHaveClass(/framework-sample-ready/);
      const frame = page.frameLocator(sample.id);
      await expect(frame.locator("body")).toHaveAttribute("data-ready", "true");
      await expect(frame.locator("html")).toHaveAttribute(sample.attribute, "dark");
      const anyButton = frame.locator('#save >> [part~="root"]').first();
      await expect.poll(() => style(anyButton, "background-color")).toBe(await style(frame.locator(sample.button), "background-color"));
    }

    await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    for (const sample of samples) {
      const frame = page.frameLocator(sample.id);
      await expect(frame.locator("html")).toHaveAttribute(sample.attribute, "light");
      await expect(frame.locator("#dark-switch")).not.toBeChecked();
      const field = frame.locator('#city >> [part~="root"]').first();
      await expect.poll(() => style(field, "background-color")).toBe("rgb(255, 255, 255)");
    }
  });
});
