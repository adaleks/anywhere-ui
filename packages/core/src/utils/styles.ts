import { config } from "../global/config";

/** A style sheet instance or raw CSS. */
export type AnywhereStyle = CSSStyleSheet | string;

const supportsConstructableStyleSheets = () =>
  typeof CSSStyleSheet !== "undefined" &&
  typeof CSSStyleSheet.prototype.replaceSync === "function";

// The reset lives in the `anywhere-ui-unstyled` cascade layer, which every
// component stylesheet declares right after its own `anywhere-ui` layer
// (`stencil.config.ts`): it always beats the component's styles, and every style
// adopted later (externalStyles, a Tailwind Pass Through class) beats it.
const UNSTYLED_RESET = `
@layer anywhere-ui-unstyled {
:host(.any-unstyled) {
  box-sizing: border-box;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  font: inherit;
  text-shadow: none;
}

:host(.any-unstyled) * {
  box-sizing: border-box;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  font: inherit;
  text-shadow: none;
}
}
`;

let unstyledResetSheet: CSSStyleSheet | null = null;

const getUnstyledResetSheet = (): CSSStyleSheet | null => {
  if (!supportsConstructableStyleSheets()) {
    return null;
  }
  if (!unstyledResetSheet) {
    unstyledResetSheet = new CSSStyleSheet();
    unstyledResetSheet.replaceSync(UNSTYLED_RESET);
  }
  return unstyledResetSheet;
};

const toCSS = (style: AnywhereStyle): string | null => {
  if (typeof style === "string") {
    return style;
  }
  if (!style) {
    return null;
  }
  try {
    return Array.from(style.cssRules)
      .map((rule) => rule.cssText)
      .join("\n");
  } catch {
    return null;
  }
};

const normalizeStyles = (styles: AnywhereStyle | AnywhereStyle[] | null) => {
  if (!styles) {
    return [];
  }
  return Array.isArray(styles) ? styles : [styles];
};

// One parsed sheet per CSS text: every component adopts the same instance instead
// of parsing its own copy (a whole Tailwind stylesheet in each shadow root).
const sheetCache = new Map<string, CSSStyleSheet>();

const toStyleSheet = (css: string): CSSStyleSheet => {
  let sheet = sheetCache.get(css);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    sheetCache.set(css, sheet);
  }
  return sheet;
};

const toStyleSheets = (styles: AnywhereStyle[]): CSSStyleSheet[] => {
  if (!supportsConstructableStyleSheets()) {
    return [];
  }
  return styles
    .map((style) => (typeof style === "string" ? toStyleSheet(style) : style))
    .filter(Boolean);
};

/**
 * Adopts the global `externalStyles` and an optional per-instance list into a
 * component shadow root. In unstyled mode a reset sheet neutralises the
 * component's own styles before the external styles apply.
 *
 * Constructable stylesheets are used when available; older browsers get a
 * `<style data-any-external-styles>` fallback.
 */
export const applyShadowStyles = (
  element: HTMLElement | null | undefined,
  options: {
    unstyled?: boolean;
    styles?: AnywhereStyle | AnywhereStyle[] | null;
  } = {}
): void => {
  const shadow = element?.shadowRoot;
  if (!shadow) {
    return;
  }

  const globalStyles = normalizeStyles(config.get("externalStyles", []));
  const localStyles = normalizeStyles(options.styles);
  const styles = [...globalStyles, ...localStyles];
  const resetSheet = options.unstyled ? getUnstyledResetSheet() : null;
  const sheets = toStyleSheets(styles);

  if (supportsConstructableStyleSheets()) {
    const next = [...shadow.adoptedStyleSheets];
    if (resetSheet && !next.includes(resetSheet)) {
      next.push(resetSheet);
    }
    for (const sheet of sheets) {
      if (!next.includes(sheet)) {
        next.push(sheet);
      }
    }
    try {
      shadow.adoptedStyleSheets = next;
      return;
    } catch {
      // Ignore adoption failures and fall through to the style element.
    }
  }

  const css = [
    options.unstyled ? UNSTYLED_RESET : "",
    ...styles.map(toCSS).filter(Boolean),
  ]
    .filter(Boolean)
    .join("\n");
  if (!css) {
    return;
  }

  const existing = shadow.querySelector<HTMLStyleElement>(
    "style[data-any-external-styles]"
  );
  if (existing) {
    existing.textContent = css;
    return;
  }
  const style = document.createElement("style");
  style.setAttribute("data-any-external-styles", "");
  style.textContent = css;
  shadow.appendChild(style);
};

/** What `adoptStyles()` accepts: CSS text, a style sheet, or a `<style>` / `<link rel="stylesheet">` of the page. */
export type AdoptableStyle = AnywhereStyle | HTMLStyleElement | HTMLLinkElement;

/** Waits for a `<link>` to load and returns its sheet (null when it failed or is cross-origin). */
const loadedSheet = (element: HTMLStyleElement | HTMLLinkElement): Promise<CSSStyleSheet | null> => {
  const sheet = element.sheet as CSSStyleSheet | null;
  if (sheet || !(element instanceof HTMLLinkElement)) {
    return Promise.resolve(sheet);
  }
  return new Promise((resolve) => {
    const done = () => resolve(element.sheet as CSSStyleSheet | null);
    element.addEventListener("load", done, { once: true });
    element.addEventListener("error", done, { once: true });
  });
};

const isBaseLayer = (rule: CSSRule) =>
  typeof CSSLayerBlockRule !== "undefined" && rule instanceof CSSLayerBlockRule && rule.name === "base";

/** The CSS of a sheet without its `base` layer. */
const adoptableCSS = (sheet: CSSStyleSheet | null): string => {
  try {
    return sheet
      ? Array.from(sheet.cssRules)
          .filter((rule) => !isBaseLayer(rule))
          .map((rule) => rule.cssText)
          .join("\n")
      : "";
  } catch {
    // a cross-origin sheet hides its rules
    return "";
  }
};

/**
 * Browsers ignore `@property` in a shadow root, and Tailwind CSS v4 utilities
 * (shadows, rings, transforms, gradients) read properties it registers that
 * way: register them on the document, where a registration applies everywhere.
 */
const registerProperties = (rules: CSSRuleList) => {
  for (const rule of Array.from(rules)) {
    if (typeof CSSPropertyRule !== "undefined" && rule instanceof CSSPropertyRule) {
      try {
        CSS.registerProperty({
          name: rule.name,
          syntax: rule.syntax,
          inherits: rule.inherits,
          ...(rule.initialValue != null ? { initialValue: rule.initialValue } : {}),
        });
      } catch {
        // already registered (by the page's own copy of the stylesheet)
      }
    } else if ("cssRules" in rule) {
      registerProperties((rule as CSSGroupingRule).cssRules);
    }
  }
};

/** Calls `visit` for every AnywhereUI element in `root`, inside shadow roots too. */
const forEachComponent = (root: Document | ShadowRoot, visit: (element: HTMLElement) => void) => {
  for (const element of Array.from(root.querySelectorAll<HTMLElement>("*"))) {
    if (!element.shadowRoot) continue;
    if (element.tagName.startsWith("ANY-")) visit(element);
    forEachComponent(element.shadowRoot, visit);
  }
};

/**
 * Adds style sheets to the global `externalStyles`, so every component adopts
 * them into its shadow root (those already on the page too), and returns the
 * adopted sheets. Use it to make utility classes, such as Tailwind classes in
 * Pass Through options, work inside the components.
 *
 * - A `<link>` is read once it has loaded; it has to be same-origin.
 * - The `base` cascade layer (Tailwind's preflight) is left out: it would reset
 *   the components' own styles, so the page's whole Tailwind stylesheet can be
 *   adopted as it is.
 * - `@property` rules are registered on the document, because browsers ignore
 *   them in a shadow root.
 *
 * ```ts
 * import { adoptStyles } from "@anywhere-ui/core";
 * import tailwind from "./tailwind.css?inline"; // Vite
 * adoptStyles(tailwind);
 * // or the stylesheet the page already loads
 * adoptStyles(document.querySelector<HTMLLinkElement>('link[href*="app"]'));
 * ```
 */
export const adoptStyles = async (...sources: AdoptableStyle[]): Promise<CSSStyleSheet[]> => {
  if (typeof document === "undefined" || !supportsConstructableStyleSheets()) {
    return [];
  }
  const sheets: CSSStyleSheet[] = [];
  for (const source of sources) {
    if (!source) continue;
    let parsed: CSSStyleSheet | null;
    if (typeof source === "string") {
      parsed = new CSSStyleSheet();
      parsed.replaceSync(source);
    } else {
      parsed = source instanceof CSSStyleSheet ? source : await loadedSheet(source);
    }
    const sheet = toStyleSheet(adoptableCSS(parsed));
    registerProperties(sheet.cssRules);
    sheets.push(sheet);
  }
  const current = normalizeStyles(config.get("externalStyles", null));
  const added = sheets.filter((sheet) => !current.includes(sheet));
  if (added.length) {
    config.set("externalStyles", [...current, ...added]);
    forEachComponent(document, (element) => {
      const host = element as HTMLElement & { externalStyles?: AnywhereStyle | AnywhereStyle[] };
      applyShadowStyles(host, {
        unstyled: host.classList.contains("any-unstyled"),
        styles: host.externalStyles,
      });
    });
  }
  return sheets;
};
