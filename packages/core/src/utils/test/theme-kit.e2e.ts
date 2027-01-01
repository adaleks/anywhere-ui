import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "./playwright";
import { SHOWCASE_THEMES, themeLoopTimeout } from "./themes";

// #459: the structural seeds (density, border widths, the field style, container corners, the
// heading font, elevation) reach the components, the default theme keeps its look without them,
// and the kit themes keep text at 4.5:1 and field borders at 3:1.

// the theme is set before the components start: switching it later would measure the colors
// halfway through their transitions
const markup = (theme: string, primary = "") => `
  <script>
    ${theme ? `document.documentElement.setAttribute("data-theme", "${theme}");` : ""}
    ${primary ? `document.documentElement.style.setProperty("--any-primary-500", "${primary}");` : ""}
  </script>
  <link rel="stylesheet" href="/build/anywhere-ui.css">
  <div style="width: 360px">
    <any-card header="Quarterly report" subtitle="Shared with the team">
      <any-input-text id="field" placeholder="Project"></any-input-text>
      <any-input-text id="filled" value="Northwind"></any-input-text>
      <any-checkbox label="Notify"></any-checkbox>
      <div slot="footer">
        <any-button id="primary" label="Publish"></any-button>
        <any-button id="secondary" label="Secondary" style-class="any-button-secondary"></any-button>
        <any-button id="success" label="Success" style-class="any-button-success"></any-button>
        <any-button id="info" label="Info" style-class="any-button-info"></any-button>
        <any-button id="warning" label="Warning" style-class="any-button-warning"></any-button>
        <any-button id="help" label="Help" style-class="any-button-help"></any-button>
        <any-button id="danger" label="Danger" style-class="any-button-danger"></any-button>
      </div>
    </any-card>
  </div>
`;

const KIT = {
  "anywhere-haven-light": { padding: 8.8, fieldBorder: [0, 2], cardRadius: 16, heading: "Inter" },
  "anywhere-haven-dark": { padding: 8.8, fieldBorder: [0, 2], cardRadius: 16, heading: "Inter" },
  "anywhere-ledger-light": { padding: 6.4, fieldBorder: [1, 1], cardRadius: 4, heading: "IBM Plex Sans" },
  "anywhere-ledger-dark": { padding: 6.4, fieldBorder: [1, 1], cardRadius: 4, heading: "IBM Plex Sans" },
  "anywhere-poster-light": { padding: 8, fieldBorder: [2, 2], cardRadius: 0, heading: "Archivo Black" },
  "anywhere-poster-dark": { padding: 8, fieldBorder: [2, 2], cardRadius: 0, heading: "Archivo Black" },
  "anywhere-atelier-light": { padding: 9.2, fieldBorder: [0, 1], cardRadius: 4, heading: "Fraunces" },
  "anywhere-atelier-dark": { padding: 9.2, fieldBorder: [0, 1], cardRadius: 4, heading: "Fraunces" },
};

const setup = async (page: Page, theme: string, primary = "") => {
  const loaded = page.url().startsWith("http");
  await page.setContent(markup(theme, primary));
  // a second setContent only changes the hash of the same URL, which loads nothing: reload the
  // page, which its newest route now serves with the new markup
  if (loaded) await page.reload();
  if (theme) await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  else await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
  for (const tag of ["any-card", "any-input-text", "any-checkbox", "any-button"]) {
    await expect(page.locator(tag).first()).toHaveClass(/hydrated/);
  }
};

/** The measurements the structural seeds decide. */
const measure = (page: Page) =>
  page.evaluate(() => {
    const part = (selector: string, name: string) =>
      document.querySelector(selector)!.shadowRoot!.querySelector(`[part~="${name}"]`) as HTMLElement;
    const input = getComputedStyle(part("#field", "input"));
    const card = getComputedStyle(part("any-card", "root"));
    const titlePart = part("any-card", "title");
    // the header text is the fallback of a <slot>, which the global `.any-element *` styles
    const title = getComputedStyle(titlePart.querySelector("slot") || titlePart);
    const button = getComputedStyle(part("#primary", "root"));
    return {
      inputPadding: parseFloat(input.paddingTop),
      inputBorder: [parseFloat(input.borderTopWidth), parseFloat(input.borderBottomWidth)],
      inputRadius: parseFloat(input.borderTopLeftRadius),
      cardRadius: parseFloat(card.borderTopLeftRadius),
      cardShadow: card.boxShadow,
      titleFont: title.fontFamily,
      titleWeight: title.fontWeight,
      buttonPadding: [parseFloat(button.paddingTop), parseFloat(button.paddingLeft)],
    };
  });

/** Contrast ratios of the text, the field border and the buttons against what is behind them. */
const contrasts = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const rgb = (color: string) => {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = "#000";
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return Array.from(canvas.getImageData(0, 0, 1, 1).data);
    };
    const luminance = ([r, g, b]: number[]) => {
      const channel = (value: number) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const ratio = (a: string, b: string) => {
      const [light, dark] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x);
      return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
    };
    const part = (selector: string, name: string) =>
      getComputedStyle(document.querySelector(selector)!.shadowRoot!.querySelector(`[part~="${name}"]`)!);
    const card = part("any-card", "root").backgroundColor;
    const input = part("#filled", "input");
    const placeholder = getComputedStyle(
      document.querySelector("#field")!.shadowRoot!.querySelector("input")!,
      "::placeholder"
    ).color;
    const box = part("any-checkbox", "box");
    const result: Record<string, number> = {
      "card title": ratio(part("any-card", "title").color, card),
      "field text": ratio(input.color, input.backgroundColor),
      placeholder: ratio(placeholder, part("#field", "input").backgroundColor),
      "field border (card)": ratio(input.borderBottomColor, card),
      "field border (field)": ratio(input.borderBottomColor, input.backgroundColor),
      "checkbox border": ratio(box.borderTopColor, card),
    };
    // a selected option, row or node: the selection is derived from the primary seed (#459)
    const probe = document.createElement("span");
    probe.style.color = "var(--any-highlight-text)";
    probe.style.backgroundColor = "var(--any-highlight-bg)";
    document.body.appendChild(probe);
    result["selected item"] = ratio(getComputedStyle(probe).color, getComputedStyle(probe).backgroundColor);
    probe.remove();
    for (const id of ["primary", "secondary", "success", "info", "warning", "help", "danger"]) {
      const button = part(`#${id}`, "root");
      result[`${id} button`] = ratio(button.color, button.backgroundColor);
    }
    return result;
  });

test.describe("theme kit (#459)", () => {
  test("the default theme keeps its look without the structural seeds", async ({ page }) => {
    await setup(page, "");
    const look = await measure(page);
    expect(look.inputPadding).toBe(8);
    expect(look.inputBorder).toEqual([1, 1]);
    expect(look.inputRadius).toBe(3);
    expect(look.cardRadius).toBe(6);
    expect(look.titleWeight).toBe("600");
    expect(look.buttonPadding).toEqual([8, 16]);
    expect(look.cardShadow).toContain("rgba(0, 0, 0, 0.08)");
  });

  test("an app's own structural seeds reach the components", async ({ page }) => {
    await setup(page, "");
    await page.addStyleTag({
      content: `:root {
        --any-density: 1.5;
        --any-field-border-width: 0 0 3px;
        --any-field-radius: 0;
        --any-radius-lg: 20px;
        --any-font-weight-heading: 800;
        --any-shadow-1: 0 0 0 4px rgb(255, 0, 0);
      }`,
    });
    await expect.poll(async () => (await measure(page)).inputPadding).toBe(12);
    const look = await measure(page);
    expect(look.inputBorder).toEqual([0, 3]);
    expect(look.inputRadius).toBe(0);
    expect(look.cardRadius).toBe(20);
    expect(look.titleWeight).toBe("800");
    expect(look.cardShadow).toBe("rgb(255, 0, 0) 0px 0px 0px 4px");
    expect(look.buttonPadding).toEqual([12, 24]);
  });

  // the showcase's primary picker (and an app) sets --any-primary-500 on :root: the focus ring
  // and the selection follow it in every theme, not the theme's own color
  test("a custom primary color reaches the focus ring and the selection in every showcase theme", async ({ page }) => {
    test.setTimeout(themeLoopTimeout(test.info().timeout));
    const focusAndSelection = async () => {
      await page.locator("#field").click();
      // the focus ring and border fade in: read them once the transitions ended
      await page.waitForFunction(() => {
        const input = document.querySelector("#field")!.shadowRoot!.querySelector("input")!;
        return document.activeElement?.id === "field" && input.getAnimations().length === 0;
      });
      return page.evaluate(() => {
        const input = document.querySelector("#field")!.shadowRoot!.querySelector("input")!;
        const probe = document.createElement("span");
        probe.style.color = "var(--any-highlight-bg)";
        document.body.appendChild(probe);
        const selection = getComputedStyle(probe).color;
        probe.remove();
        return { focus: getComputedStyle(input).boxShadow, border: getComputedStyle(input).borderBottomColor, selection };
      });
    };
    for (const theme of SHOWCASE_THEMES) {
      await setup(page, theme);
      const own = await focusAndSelection();
      await setup(page, theme, "#e11d48");
      const custom = await focusAndSelection();
      expect(custom.focus, `${theme || "default"}: focus ring`).not.toBe(own.focus);
      expect(custom.border, `${theme || "default"}: focused border`).not.toBe(own.border);
      expect(custom.selection, `${theme || "default"}: selection`).not.toBe(own.selection);
    }
  });

  for (const [theme, expected] of Object.entries(KIT)) {
    test(`${theme} sets its structure and keeps 4.5:1 text and 3:1 borders`, async ({ page }) => {
      await setup(page, theme);
      await expect.poll(async () => (await measure(page)).cardRadius).toBe(expected.cardRadius);
      const look = await measure(page);
      expect(look.inputPadding).toBeCloseTo(expected.padding, 1);
      expect(look.inputBorder).toEqual(expected.fieldBorder);
      expect(look.titleFont).toContain(expected.heading);
      expect(look.cardShadow).not.toBe("none");

      const ratios = await contrasts(page);
      for (const [name, value] of Object.entries(ratios)) {
        const minimum = /border/.test(name) ? 3 : 4.5;
        expect(value, `${theme}: ${name}`).toBeGreaterThanOrEqual(minimum);
      }
    });
  }
});
