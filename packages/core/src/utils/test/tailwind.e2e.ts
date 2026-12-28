import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { compile, optimize } from "@tailwindcss/node";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { appTest, test } from "./playwright";

/**
 * The Tailwind CSS integration (#389): the theme bridge, the utilities and the
 * part variants of `@anywhere-ui/core/css/tailwind.css` (v4) and
 * `@anywhere-ui/core/tailwind` (v3), and Pass Through classes in an unstyled
 * component through `adoptStyles()`. The stylesheets are compiled here the way
 * the Tailwind CLI and bundler plugins do it.
 */

const coreDir = resolve(__dirname, "../../..");
const requireFromCore = createRequire(resolve(coreDir, "package.json"));
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Compiles a Tailwind CSS v4 stylesheet for the given class candidates. */
const tailwind4 = async (input: string, candidates: string[]) => {
  const compiler = await compile(input, { base: coreDir, onDependency: () => undefined });
  return optimize(compiler.build(candidates)).code;
};

/** Compiles a Tailwind CSS v3 stylesheet with the AnywhereUI plugin. */
const tailwind3 = async (config: Record<string, unknown>, html: string) => {
  const postcss = requireFromCore("postcss");
  const tailwindcss = requireFromCore("tailwindcss-v3");
  const result = await postcss([tailwindcss({ content: [{ raw: html }], ...config })]).process(
    "@tailwind base; @tailwind utilities;",
    { from: undefined }
  );
  return result.css as string;
};

/** The app's primary palette for the tests: Tailwind's teal. */
const TEAL_PRIMARY = STEPS.map((step) => `--color-primary-${step}: var(--color-teal-${step});`).join("\n");

const style = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

/** The native button of an any-button and the field of an any-dropdown. */
const buttonRoot = (page: Page, selector = "any-button") => page.locator(`${selector} >> [part~="root"]`).first();
const dropdownRoot = (page: Page) => page.locator('any-dropdown >> [part~="root"]').first();

const load = async (page: Page, css: string, html: string) => {
  // no transitions: a color read right after a change is the final one
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css"><style>${css}</style>${html}`);
  for (const element of await page.locator("any-button, any-dropdown").all()) {
    await expect(element).toHaveClass(/hydrated/);
  }
  // the theme stylesheet has applied
  await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--any-primary-500") !== "");
};

const PROBES = `
  <div id="primary" class="bg-primary-500 rounded-md"></div>
  <div id="light" class="bg-surface-0 border border-surface-300"></div>
  <div id="dark" class="bg-surface-950 border border-surface-600"></div>`;
const PROBE_CLASSES = ["bg-primary-500", "rounded-md", "bg-surface-0", "border", "border-surface-300", "bg-surface-950", "border-surface-600"];

test.describe("Tailwind CSS v4", () => {
  test("with the bridge, Button and Dropdown use the app's primary color, radius and dark variant", async ({ page }) => {
    const css = await tailwind4(
      `@import "tailwindcss";
       @custom-variant dark (&:where(.dark, .dark *));
       @import "@anywhere-ui/core/css/tailwind.css";
       @theme { ${TEAL_PRIMARY} --radius-md: 0.75rem; }`,
      PROBE_CLASSES
    );
    await load(page, css, `<any-button label="Save"></any-button><any-dropdown placeholder="City"></any-dropdown>${PROBES}`);

    const primary = page.locator("#primary");
    await expect.poll(() => style(buttonRoot(page), "background-color")).toBe(await style(primary, "background-color"));
    await expect.poll(() => style(buttonRoot(page), "border-top-left-radius")).toBe("12px");
    await expect.poll(() => style(dropdownRoot(page), "border-top-left-radius")).toBe("12px");
    await expect.poll(() => style(dropdownRoot(page), "background-color")).toBe(await style(page.locator("#light"), "background-color"));
    await expect.poll(() => style(dropdownRoot(page), "border-top-color")).toBe(await style(page.locator("#light"), "border-top-color"));

    // the app's dark variant (a class on <html>) switches the components too
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    const dark = page.locator("#dark");
    await expect.poll(() => style(dropdownRoot(page), "background-color")).toBe(await style(dark, "background-color"));
    await expect.poll(() => style(dropdownRoot(page), "border-top-color")).toBe(await style(dark, "border-top-color"));
    // 500 stays the brand color in the dark scale
    await expect.poll(() => style(buttonRoot(page), "background-color")).toBe(await style(primary, "background-color"));
  });

  test("the bridge follows the default dark variant, the system preference", async ({ page }) => {
    const css = await tailwind4(
      `@import "tailwindcss";
       @import "@anywhere-ui/core/css/tailwind.css";`,
      PROBE_CLASSES
    );
    await load(page, css, `<any-dropdown placeholder="City"></any-dropdown><any-button label="Save"></any-button>${PROBES}`);
    await expect.poll(() => style(dropdownRoot(page), "background-color")).toBe(await style(page.locator("#light"), "background-color"));

    await page.emulateMedia({ colorScheme: "dark" });
    await expect
      .poll(() => style(dropdownRoot(page), "background-color"))
      .toBe(await style(page.locator("#dark"), "background-color"));
  });

  test("tailwind-utilities.css keeps the AnywhereUI theme; part-<name>: styles a part from the page", async ({ page }) => {
    const css = await tailwind4(
      `@import "tailwindcss";
       @import "@anywhere-ui/core/css/tailwind-utilities.css";`,
      ["part-root:rounded-full", "bg-any-primary", "rounded-any", "text-any-muted"]
    );
    await load(
      page,
      css,
      `<any-button class="part-root:rounded-full" label="Pill"></any-button>
       <div id="token" class="bg-any-primary rounded-any"></div>`
    );
    // the default theme's primary (#8f00ff), read by the utility
    await expect.poll(() => style(buttonRoot(page), "background-color")).toBe("rgb(143, 0, 255)");
    expect(await style(page.locator("#token"), "background-color")).toBe("rgb(143, 0, 255)");
    expect(await style(page.locator("#token"), "border-top-left-radius")).toBe("3px");
    // rounded-full, set on the host, reaches the button inside the shadow root
    await expect.poll(async () => parseFloat(await style(buttonRoot(page), "border-top-left-radius"))).toBeGreaterThan(1000);
  });

  test("an unstyled component takes Tailwind Pass Through classes through adoptStyles()", async ({ page }) => {
    // the app's whole stylesheet, preflight included: adoptStyles() leaves the base layer out
    const css = await tailwind4(`@import "tailwindcss";`, [
      "bg-teal-600",
      "text-white",
      "px-4",
      "py-2",
      "rounded-full",
      "shadow-md",
    ]);
    await load(
      page,
      "",
      `<any-button id="headless" unstyled label="Save"></any-button>
       <any-button id="styled" label="Styled"></any-button>`
    );
    const headless = buttonRoot(page, "#headless");
    const styled = buttonRoot(page, "#styled");
    // the default theme's primary button, once its transitions are over
    await expect.poll(() => style(styled, "background-color")).toBe("rgb(143, 0, 255)");
    const styledBefore = {
      padding: await style(styled, "padding-left"),
      background: await style(styled, "background-color"),
      border: await style(styled, "border-top-width"),
    };
    expect(parseFloat(styledBefore.padding)).toBeGreaterThan(0);
    // the reset of the unstyled mode
    await expect.poll(() => style(headless, "background-color")).toBe("rgba(0, 0, 0, 0)");

    // adopted after the components rendered: they pick the styles up
    const adopted = await page.evaluate(async (text) => {
      const element = document.querySelector("#headless") as HTMLElement & { pt: unknown };
      element.pt = { root: { class: "bg-teal-600 text-white px-4 py-2 rounded-full shadow-md" } };
      const sheets = await (window as any).AnywhereUI.adoptStyles(text);
      return sheets.length;
    }, css);
    expect(adopted).toBe(1);

    await expect.poll(() => style(headless, "background-color")).not.toBe("rgba(0, 0, 0, 0)");
    await expect.poll(() => style(headless, "color")).toBe("rgb(255, 255, 255)");
    await expect.poll(() => style(headless, "padding-left")).toBe("16px");
    await expect.poll(async () => parseFloat(await style(headless, "border-top-left-radius"))).toBeGreaterThan(1000);
    // Tailwind's shadow utilities read @property-registered variables, which the
    // page does not load here: adoptStyles() registers them on the document
    await expect.poll(() => style(headless, "box-shadow")).not.toBe("none");

    // the styled button keeps its own look: the preflight reset was not adopted
    await expect.poll(() => style(styled, "padding-left")).toBe(styledBefore.padding);
    await expect.poll(() => style(styled, "background-color")).toBe(styledBefore.background);
    await expect.poll(() => style(styled, "border-top-width")).toBe(styledBefore.border);

    // a component rendered after the adoption gets the styles too
    await page.evaluate(() => {
      const late = document.createElement("any-button") as HTMLElement & { unstyled: boolean; pt: unknown; label: string };
      late.id = "late";
      late.unstyled = true;
      late.label = "Late";
      late.pt = { root: { class: "px-4 rounded-full" } };
      document.body.append(late);
    });
    await expect(page.locator("#late")).toHaveClass(/hydrated/);
    await expect.poll(() => style(buttonRoot(page, "#late"), "padding-left")).toBe("16px");
  });
});

test.describe("Tailwind CSS v3", () => {
  test("the plugin bridges the theme's primary color and the class dark mode, and adds the utilities", async ({ page }) => {
    const html = `<div class="part-root:rounded-full bg-any-primary/20 text-any-muted"></div>`;
    const colors = requireFromCore("tailwindcss-v3/colors");
    const css = await tailwind3(
      {
        darkMode: "class",
        corePlugins: { preflight: false },
        theme: { extend: { colors: { primary: colors.teal } } },
        plugins: [requireFromCore("./tailwind")],
      },
      html
    );
    await load(
      page,
      css,
      `<any-button class="part-root:rounded-full" label="Save"></any-button><any-dropdown placeholder="City"></any-dropdown>`
    );
    // teal-500 and the theme's md radius on the dropdown, rounded-full through the part variant
    await expect.poll(() => style(buttonRoot(page), "background-color")).toBe("rgb(20, 184, 166)");
    await expect.poll(async () => parseFloat(await style(buttonRoot(page), "border-top-left-radius"))).toBeGreaterThan(1000);
    await expect.poll(() => style(dropdownRoot(page), "border-top-left-radius")).toBe("6px");
    await expect.poll(() => style(dropdownRoot(page), "background-color")).toBe("rgb(255, 255, 255)");

    // `darkMode: "class"`, the class set from JavaScript only (not in the scanned content)
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    // slate-950 and slate-600
    await expect.poll(() => style(dropdownRoot(page), "background-color")).toBe("rgb(2, 6, 23)");
    await expect.poll(() => style(dropdownRoot(page), "border-top-color")).toBe("rgb(71, 85, 105)");
  });
});

test.describe("Pass Through classes and hidden parts", () => {
  test("a display utility does not show a closed or hidden part", async ({ page }) => {
    // Pass Through classes win over the component's own styles (the anywhere-ui
    // cascade layer): the hidden states must hold against them
    await load(
      page,
      "",
      `<any-button label="Save"></any-button>
       <any-dialog id="dialog" header="Dialog"><p>Content</p></any-dialog>
       <any-drawer id="drawer" header="Drawer"><p>Content</p></any-drawer>`
    );
    for (const id of ["#dialog", "#drawer"]) await expect(page.locator(id)).toHaveClass(/hydrated/);
    await page.evaluate(async () => {
      await (window as any).AnywhereUI.adoptStyles(".grid { display: grid } .flex { display: flex }");
      const parts = { mask: { class: "grid" }, wrapper: { class: "flex" }, footer: { class: "flex" } };
      (document.querySelector("#dialog") as HTMLElement & { pt: unknown }).pt = parts;
      (document.querySelector("#drawer") as HTMLElement & { pt: unknown }).pt = parts;
      const part = document.createElement("span");
      part.id = "hidden-part";
      part.className = "flex";
      part.hidden = true;
      document.querySelector("any-button").shadowRoot.append(part);
    });
    const display = (selector: string) => style(page.locator(selector).first(), "display");

    await expect.poll(() => display("any-button >> #hidden-part")).toBe("none");
    for (const id of ["#dialog", "#drawer"]) {
      await expect.poll(() => display(`${id} >> [part~="mask"]`)).toBe("none");
    }
    await expect.poll(() => display('#dialog >> [part~="wrapper"]')).toBe("none");

    // open: the classes apply, and an empty footer stays hidden
    await page.evaluate(() => {
      (document.querySelector("#dialog") as HTMLElement & { open(): Promise<void> }).open();
      (document.querySelector("#drawer") as HTMLElement & { open(): Promise<void> }).open();
    });
    await expect.poll(() => display('#dialog >> [part~="mask"]')).toBe("grid");
    await expect.poll(() => display('#dialog >> [part~="wrapper"]')).toBe("flex");
    await expect.poll(() => display('#drawer >> [part~="mask"]')).toBe("grid");
    for (const id of ["#dialog", "#drawer"]) {
      await expect.poll(() => display(`${id} >> [part~="footer"]`)).toBe("none");
    }
  });
});

appTest.describe("Tailwind CSS sample (showcase)", () => {
  appTest("follows the palette and the dark mode; its headless dialog takes the Pass Through classes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/app/tailwind/sample.html");
    await expect(page.locator("body")).toHaveAttribute("data-ready", "true");
    const submit = buttonRoot(page, "#submit");
    const chip = page.locator('[title="any-primary-500"]');

    // teal (Tailwind's teal-500), the sample's primary
    await expect.poll(() => style(submit, "background-color")).toBe(await style(chip, "background-color"));
    const teal = await style(chip, "background-color");
    await page.locator("#primary-picker").getByText("rose", { exact: true }).click();
    await expect.poll(() => style(chip, "background-color")).not.toBe(teal);
    await expect.poll(() => style(submit, "background-color")).toBe(await style(chip, "background-color"));

    const field = page.locator('#city >> [part~="root"]').first();
    const lightField = await style(field, "background-color");
    await page.locator("#dark-switch").click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect.poll(() => style(field, "background-color")).not.toBe(lightField);

    // the closed dialog shows nothing; open, the Tailwind classes style it
    const panel = page.locator('#dialog >> [part~="panel"]');
    await expect(panel).toBeHidden();
    await expect.poll(() => style(page.locator('#dialog >> [part~="mask"]'), "display")).toBe("none");
    await page.locator("#open-dialog").click();
    await expect(panel).toBeVisible();
    await expect.poll(() => style(panel, "border-top-left-radius")).toBe("16px");
    await expect.poll(() => style(panel, "box-shadow")).not.toBe("none");
    await expect.poll(() => style(page.locator('#dialog >> [part~="content"]'), "padding-left")).toBe("24px");
    await page.locator("#cancel-dialog").click();
    await expect(panel).toBeHidden();
  });
});

appTest.describe("Tailwind CSS page (showcase)", () => {
  /** The showcase's own --any-primary-500, as a computed color. */
  const showcasePrimary = (page: Page) =>
    page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.background = "var(--any-primary-500)";
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
  const setShowcaseTheme = (page: Page, theme: string) =>
    page.evaluate((value) => {
      if (value) document.documentElement.setAttribute("data-theme", value);
      else document.documentElement.removeAttribute("data-theme");
    }, theme);

  appTest("the live sample follows the showcase theme: dark mode and primary colors", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("anywhereTheme", "anywhere-default-dark-violet"));
    await page.goto("/tailwind");
    const frameElement = page.locator("#tailwind-sample");
    const frame = page.frameLocator("#tailwind-sample");
    const sampleRoot = frame.locator("html");
    const chip = frame.locator('[title="any-primary-500"]');

    // revealed once it has the theme, already dark
    await expect(frameElement).toHaveClass(/framework-sample-ready/);
    await expect(sampleRoot).toHaveClass(/dark/);
    await expect(frame.locator("#primary-picker")).toHaveJSProperty("value", "showcase");
    await expect.poll(() => style(chip, "background-color")).toBe(await showcasePrimary(page));

    // the showcase switches to light, then to another theme: the sample follows
    await setShowcaseTheme(page, "");
    await expect(sampleRoot).not.toHaveClass(/dark/);
    await expect.poll(() => style(chip, "background-color")).toBe(await showcasePrimary(page));
    const violet = await showcasePrimary(page);
    await setShowcaseTheme(page, "bootstrap4-light-blue");
    const blue = await showcasePrimary(page);
    expect(blue).not.toBe(violet);
    await expect.poll(() => style(chip, "background-color")).toBe(blue);
    await expect.poll(() => style(frame.locator('#submit >> [part~="root"]').first(), "background-color")).toBe(blue);
    await setShowcaseTheme(page, "bootstrap4-dark-blue");
    await expect(sampleRoot).toHaveClass(/dark/);
  });
});
