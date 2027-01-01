"use strict";
/**
 * AnywhereUI plugin for Tailwind CSS v3 (#389). Tailwind CSS v4 uses
 * `@anywhere-ui/core/css/tailwind.css` instead.
 *
 *   // tailwind.config.js
 *   module.exports = {
 *     darkMode: "class",
 *     plugins: [require("@anywhere-ui/core/tailwind")],
 *   };
 *
 * - the theme bridge: the AnywhereUI seed tokens follow the `primary` and
 *   `surface` colors of the Tailwind theme (indigo and slate when the theme has
 *   none), `borderRadius.md`, `fontFamily.sans` and the `darkMode` setting;
 *   `require("@anywhere-ui/core/tailwind")({ bridge: false })` keeps the
 *   AnywhereUI theme and only adds the utilities;
 * - utilities for the AnywhereUI tokens: bg-any-primary, text-any-muted,
 *   border-any-surface, rounded-any, font-any, ... (see `css/tailwind-utilities.css`);
 * - `part-<name>:` styles a CSS part of a component from the page
 *   (`<any-button class="part-root:rounded-full">`, `part-[root]:` for any name).
 *
 * The plugin does not import `tailwindcss`, so it works with the copy the app has.
 */
const PARTS = require("./parts.js");

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
/** The dark scales turn around: 500 stays the brand color, hover (600) and active (700) get lighter. */
const mirror = (step) => (step === 500 ? 500 : 1000 - step);

/** A token as a v3 color that supports opacity modifiers (`bg-any-primary/20`). */
const token = (name) => `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;
const scale = (name, steps) => Object.fromEntries(steps.map((step) => [step, token(`--any-${name}-${step}`)]));

const colors = {
  "any-primary": { DEFAULT: token("--any-primary-500"), ...scale("primary", STEPS), contrast: token("--any-primary-contrast") },
  "any-surface": scale("surface", [0, ...STEPS]),
  "any-text": token("--any-text"),
  "any-emphasis": token("--any-text-emphasis"),
  "any-muted": token("--any-text-muted"),
  "any-border": token("--any-border"),
  "any-content": token("--any-content-bg"),
  "any-field": { DEFAULT: token("--any-field-bg"), border: token("--any-field-border") },
  "any-highlight": { DEFAULT: token("--any-highlight-bg"), text: token("--any-highlight-text") },
  "any-focus": token("--any-focus-color"),
  "any-error": token("--any-error"),
};

/** A theme color as a plain CSS value (v3 colors may be functions of the opacity). */
const colorValue = (value) => (typeof value === "function" ? value({ opacityValue: 1 }) : value);

/**
 * A class selector as an attribute selector: Tailwind v3 drops a base rule with a
 * class that its content scan did not find, and the dark class is often only
 * set from JavaScript.
 */
const withoutClasses = (selector) => selector.replace(/\.([\w-]+)/g, '[class~="$1"]');

/** The selector or at-rule of the app's dark mode, from the v3 `darkMode` setting. */
const darkScope = (darkMode, override) => {
  if (override) return override;
  const [mode, value] = Array.isArray(darkMode) ? darkMode : [darkMode];
  if (mode === "class") return `:root${withoutClasses(value ?? ".dark")}`;
  if (mode === "selector") return `:root:is(${withoutClasses(value ?? ".dark")})`;
  // "media" (the v3 default), and "variant", whose selector the plugin cannot read
  return "@media (prefers-color-scheme: dark)";
};

/** The seed tokens from the Tailwind theme: light, and dark under the app's dark scope. */
const bridge = (theme, darkMode, options) => {
  const primary = theme("colors.primary") || theme("colors.indigo");
  const surface = { 0: theme("colors.white") || "#ffffff", ...(theme("colors.surface") || theme("colors.slate")) };
  const p = (step) => colorValue(primary[step]);
  const s = (step) => colorValue(surface[step]);
  const fontFamily = theme("fontFamily.sans");
  const red = theme("colors.red") || {};
  const light = {
    ...Object.fromEntries(STEPS.map((step) => [`--any-primary-${step}`, p(step)])),
    "--any-primary-contrast": colorValue(theme("colors.white")) || "#ffffff",
    ...Object.fromEntries([0, ...STEPS].map((step) => [`--any-surface-${step}`, s(step)])),
    "--any-text": s(700),
    "--any-text-emphasis": s(900),
    "--any-text-muted": s(500),
    "--any-border": s(200),
    "--any-content-bg": s(0),
    "--any-field-bg": s(0),
    "--any-field-border": s(300),
    "--any-highlight-bg": p(50),
    "--any-highlight-text": p(700),
    "--any-focus-color": p(200),
    "--any-error": colorValue(red[600]) || "#dc2626",
    "--any-radius": theme("borderRadius.md") || "0.375rem",
    "--any-font-family": Array.isArray(fontFamily) ? fontFamily.join(", ") : fontFamily,
    // shape, density and elevation (#459)
    "--any-radius-lg": theme("borderRadius.xl") || "0.75rem",
    "--any-field-radius": theme("borderRadius.md") || "0.375rem",
    "--any-density": "1",
    "--any-border-width": theme("borderWidth.DEFAULT") || "1px",
    "--any-field-border-width": theme("borderWidth.DEFAULT") || "1px",
    "--any-font-size": [].concat(theme("fontSize.base") || "1rem")[0],
    "--any-font-family-heading": Array.isArray(fontFamily) ? fontFamily.join(", ") : fontFamily,
    "--any-font-weight-heading": theme("fontWeight.semibold") || "600",
    "--any-shadow-1": theme("boxShadow.sm"),
    "--any-shadow-2": theme("boxShadow.lg"),
    "--any-shadow-3": theme("boxShadow.xl"),
    "color-scheme": "light",
  };
  const dark = {
    ...Object.fromEntries(STEPS.map((step) => [`--any-primary-${step}`, p(mirror(step))])),
    "--any-surface-0": s(950),
    ...Object.fromEntries(STEPS.map((step) => [`--any-surface-${step}`, s(mirror(step))])),
    "--any-text": s(200),
    "--any-text-emphasis": s(0),
    "--any-text-muted": s(400),
    "--any-border": s(700),
    "--any-content-bg": s(900),
    "--any-field-bg": s(950),
    "--any-field-border": s(600),
    "--any-highlight-bg": `color-mix(in srgb, ${p(400)} 16%, transparent)`,
    "--any-highlight-text": p(200),
    "--any-focus-color": p(400),
    "--any-error": colorValue(red[400]) || "#f87171",
    "color-scheme": "dark",
  };
  // `:root[data-theme]` and `:root[theme]` win over the AnywhereUI named themes
  const scope = ":root, :root[data-theme], :root[theme]";
  const darkRule = darkScope(darkMode, options.dark);
  return {
    [scope]: light,
    ...(darkRule.startsWith("@")
      ? { [darkRule]: { [scope]: dark } }
      : { [`${darkRule}, ${darkRule}[data-theme], ${darkRule}[theme]`]: dark }),
  };
};

/**
 * @param {{ bridge?: boolean, dark?: string }} [options]
 *   `bridge: false` keeps the AnywhereUI theme (utilities and variants only);
 *   `dark` overrides the selector or at-rule of dark mode (`":root[data-mode=dark]"`).
 */
function anywhereUI(options = {}) {
  return {
    handler({ addBase, addUtilities, matchVariant, theme, config }) {
      if (options.bridge !== false) {
        addBase(bridge(theme, config("darkMode"), options));
      }
      addUtilities({ ".border-any-surface": { "border-color": "var(--any-border)" } });
      matchVariant("part", (name) => `&::part(${name})`, {
        values: Object.fromEntries(PARTS.map((name) => [name, name])),
      });
    },
    config: {
      theme: {
        extend: {
          colors,
          borderRadius: { any: "var(--any-radius)" },
          fontFamily: { any: "var(--any-font-family)" },
        },
      },
    },
  };
}
// works as `plugins: [plugin]` and `plugins: [plugin({ bridge: false })]`, like tailwindcss/plugin's withOptions
anywhereUI.__isOptionsFunction = true;

module.exports = anywhereUI;
module.exports.default = anywhereUI;
module.exports.parts = PARTS;
