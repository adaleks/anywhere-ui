import { config } from "../global/config";

/** A style sheet instance or raw CSS. */
export type AnywhereStyle = CSSStyleSheet | string;

const supportsConstructableStyleSheets = () =>
  typeof CSSStyleSheet !== "undefined" &&
  typeof CSSStyleSheet.prototype.replaceSync === "function";

const UNSTYLED_RESET = `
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

const toStyleSheets = (styles: AnywhereStyle[]): CSSStyleSheet[] => {
  if (!supportsConstructableStyleSheets()) {
    return [];
  }
  return styles
    .map((style) => {
      if (typeof style !== "string") {
        return style;
      }
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(style);
      return sheet;
    })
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
