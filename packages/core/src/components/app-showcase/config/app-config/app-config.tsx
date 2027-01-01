import { Component, h, Element, State } from "@stencil/core";
import {
  DESIGN_PRESETS,
  PRIMARY_COLORS,
  STYLE_PRESETS,
  SURFACE_PRESETS,
  THEME_FAMILIES,
} from "../../../../app/data/themes";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const hexToRgb = (hex: string) => {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

const rgbToHsl = ({ r, g, b }: { r: number; g: number; b: number }) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: lightness * 100 };
  const delta = max - min;
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue = 0;
  if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  return { h: hue * 60, s: saturation * 100, l: lightness * 100 };
};

const hslToHex = (h: number, s: number, l: number) => {
  const hue = ((h % 360) + 360) % 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - chroma / 2;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (hue < 60) [red, green, blue] = [chroma, x, 0];
  else if (hue < 120) [red, green, blue] = [x, chroma, 0];
  else if (hue < 180) [red, green, blue] = [0, chroma, x];
  else if (hue < 240) [red, green, blue] = [0, x, chroma];
  else if (hue < 300) [red, green, blue] = [x, 0, chroma];
  else [red, green, blue] = [chroma, 0, x];
  const channel = (value: number) =>
    Math.round((value + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return "#" + channel(red) + channel(green) + channel(blue);
};

/** Relative luminance (WCAG), which the contrast ratio is computed from. */
const luminance = ({ r, g, b }: { r: number; g: number; b: number }) => {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/**
 * `color` in another hue and saturation with the same luminance, so a tinted theme keeps its
 * contrast (the same HSL lightness is brighter or darker depending on the hue).
 */
const tint = (color: { r: number; g: number; b: number }, hue: number, saturation: number) => {
  const target = luminance(color);
  let low = 0;
  let high = 100;
  for (let step = 0; step < 12; step++) {
    const middle = (low + high) / 2;
    if (luminance(hexToRgb(hslToHex(hue, saturation, middle))) < target) low = middle;
    else high = middle;
  }
  return hslToHex(hue, saturation, high);
};

const parseColor = (value: string) => {
  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    const rgb = hexToRgb(value);
    return { ...rgb, a: 1 };
  }
  const match = value.match(/^rgba?\(([^)]+)\)$/i);
  if (!match) return null;
  const parts = match[1].split(",").map((part) => part.trim());
  return {
    r: Number(parts[0]),
    g: Number(parts[1]),
    b: Number(parts[2]),
    a: parts[3] === undefined ? 1 : Number(parts[3]),
  };
};

/**
 * The seeds and older tokens that are neutral by role. They take the surface tint whatever
 * their saturation: HSL calls a near white (#fffdfa) or a dark slate (#111827) saturated.
 */
const NEUTRAL_TOKEN =
  /^--(?:any-)?surface-|^--any-(?:content-bg|text|text-emphasis|text-muted|border|field-bg|field-border)$/;

@Component({
  tag: "app-config",
  styleUrl: "app-config.scss",
  shadow: false,
  scoped: true,
})
export class AppConfig {
  @Element() element: HTMLElement;

  @State() rippleSwitchChecked = true;

  private themeColorTokens: string[] | null = null;

  private surfaceOverrideNames: string[] = [];

  /** localStorage is unavailable during SSR and in restricted environments */
  private get storage(): Storage | null {
    try {
      return typeof localStorage !== "undefined" ? localStorage : null;
    } catch {
      return null;
    }
  }

  logoMap = {
    "anywhere-default": "anywhere-default-violet.png",
    "anywhere-default-dark-violet": "anywhere-dark-violet.png",
    "anywhere-default-dark-purple": "anywhere-dark-purple.png",
    "anywhere-default-light-purple": "anywhere-light-purple.png",
    "bootstrap4-light-blue": "bootstrap4-light-blue.svg",
    "bootstrap4-light-purple": "bootstrap4-light-purple.svg",
    "bootstrap4-dark-blue": "bootstrap4-dark-blue.svg",
    "bootstrap4-dark-purple": "bootstrap4-dark-purple.svg",
    "anywhere-haven-light": "haven-light.svg",
    "anywhere-haven-dark": "haven-dark.svg",
    "anywhere-ledger-light": "ledger-light.svg",
    "anywhere-ledger-dark": "ledger-dark.svg",
    "anywhere-poster-light": "poster-light.svg",
    "anywhere-poster-dark": "poster-dark.svg",
    "anywhere-atelier-light": "atelier-light.svg",
    "anywhere-atelier-dark": "atelier-dark.svg",
  };

  componentDidLoad() {
    // app-config is part of the showcase shell; rendering it standalone
    // (e.g. in a spec test) must not throw.
    const layoutWrapper = document.querySelector(
      ".layout-wrapper"
    ) as HTMLElement | null;
    if (!layoutWrapper) return;

    this.attachEventListeners();
    const theme = this.storage?.getItem("anywhereTheme") ?? null;
    layoutWrapper.classList.remove("layout-wrapper-light");
    layoutWrapper.classList.remove("layout-wrapper-dark");
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
      this.updateAppThemeImage(theme);
      if (theme.includes("dark")) {
        layoutWrapper.classList.add("layout-wrapper-dark");
      } else {
        layoutWrapper.classList.add("layout-wrapper-light");
      }
    } else {
      layoutWrapper.classList.add("layout-wrapper-light");
    }
    const rippleSwitch = this.element.querySelector(
      "#ripple-switch"
    ) as HTMLAnyCheckboxElement;
    rippleSwitch.checked = true;
    rippleSwitch.addEventListener("valueChange", (event: CustomEvent) => {
      if (!event.detail.checked) {
        document.body.classList.add("any-ripple-disabled");
      } else {
        document.body.classList.remove("any-ripple-disabled");
      }
    });

    const storedPrimary = this.storage?.getItem("anywherePrimaryColor");
    if (storedPrimary) this.applyPrimary(storedPrimary);

    const storedDesign = this.storage?.getItem("anywhereDesign");
    if (storedDesign) this.applyDesign(storedDesign);

    const storedStyle = this.storage?.getItem("anywhereStyle");
    if (storedStyle) this.applyStyle(storedStyle);

    const storedSurface = this.storage?.getItem("anywhereSurface");
    if (storedSurface && storedSurface !== "default") {
      this.applySurface(storedSurface);
    }

    new MutationObserver(() => {
      const surface = localStorage.getItem("anywhereSurface");
      if (surface && surface !== "default") this.applySurface(surface);
      this.updatePanelState();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    this.buyMeACoffeeStyleChange();
    this.updateThemeSwatches();
  }

  attachEventListeners() {
    this.element
      .querySelector(".layout-config-button")
      .addEventListener("click", () => {
        this.toggleConfigPanel();
      });

    this.element
      .querySelector(".layout-config-close")
      .addEventListener("click", () => {
        this.closeConfigPanel();
      });

    document.addEventListener("click", (event) => {
      if (
        this.element
          .querySelector(".layout-config")
          .classList.contains("layout-config-active") &&
        !this.element.contains(event.target as HTMLElement)
      ) {
        this.closeConfigPanel();
      }
    });

    this.element.querySelectorAll("[data-primary]").forEach((el) => {
      el.addEventListener("click", () => {
        const color = el.getAttribute("data-primary");
        if (color) this.applyPrimary(color);
      });
    });

    this.element.querySelectorAll("[data-theme-family]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-theme-family");
        if (id) this.selectFamily(id);
      });
    });

    this.element.querySelectorAll("[data-surface]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-surface");
        if (id) this.applySurface(id);
      });
    });

    this.element.querySelectorAll("[data-design]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-design");
        if (id) this.applyDesign(id);
      });
    });

    this.element.querySelectorAll("[data-style]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.getAttribute("data-style");
        if (id) this.applyStyle(id);
      });
    });

    this.element.querySelectorAll("[data-mode]").forEach((el) => {
      el.addEventListener("click", () => {
        const mode = el.getAttribute("data-mode");
        if (mode) this.setMode(mode);
      });
    });

    this.element.querySelectorAll("[data-device-mode]").forEach((el) => {
      el.addEventListener("click", () => {
        const mode = el.getAttribute("data-device-mode");
        if (mode) this.applyDeviceMode(mode);
      });
    });
  }

  toggleConfigPanel() {
    const configPanel = this.element.querySelector(".layout-config");
    const buttonIcon = this.element.querySelector(".layout-config-button span");
    if (!configPanel) return;

    if (configPanel.classList.contains("layout-config-active")) {
      buttonIcon?.classList.add("any-spin-right");
    } else {
      buttonIcon?.classList.add("any-spin-left");
    }

    configPanel.classList.toggle("layout-config-active");

    setTimeout(() => {
      buttonIcon.classList.remove("any-spin-left", "any-spin-right");
    }, 1000);
  }

  closeConfigPanel() {
    const configPanel = this.element.querySelector(".layout-config");
    const buttonIcon = this.element.querySelector(".layout-config-button span");
    if (!configPanel) return;

    configPanel.classList.remove("layout-config-active");
    buttonIcon?.classList.add("any-spin-right");

    setTimeout(() => {
      buttonIcon?.classList.remove("any-spin-right");
    }, 1000);
  }

  changeTheme(theme: string) {
    if (theme === "anywhere-default") {
      document.documentElement.removeAttribute("data-theme");
      this.storage?.removeItem("anywhereTheme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
      this.storage?.setItem("anywhereTheme", theme);
    }

    document
      .querySelector(".layout-wrapper")
      .classList.remove("layout-wrapper-light");
    document
      .querySelector(".layout-wrapper")
      .classList.remove("layout-wrapper-dark");

    if (theme.includes("dark")) {
      document
        .querySelector(".layout-wrapper")
        .classList.add("layout-wrapper-dark");
    } else {
      document
        .querySelector(".layout-wrapper")
        .classList.add("layout-wrapper-light");
    }

    this.updateAppThemeImage(theme);
    this.updateThemeSwatches();

    this.buyMeACoffeeStyleChange();
  }

  private updateThemeSwatches() {
    this.updatePanelState();
  }

  // One implementation for the boot script and the panel: src/app/theme-boot.js sets
  // the primary seed tokens (and the deprecated RGB / HSL channels) on <html>.
  private get themeBoot(): { applyPrimary(hex: string): void; tokens: string[] } | undefined {
    return (window as any).AnywhereThemeBoot;
  }

  private applyPrimary(hex: string) {
    this.themeBoot?.applyPrimary(hex);
    localStorage.setItem("anywherePrimaryColor", hex);
    this.updatePanelState();
  }

  private clearPrimary() {
    const root = document.documentElement;
    this.themeBoot?.tokens.forEach((name) => root.style.removeProperty(name));
    localStorage.removeItem("anywherePrimaryColor");
    this.updatePanelState();
  }

  private applySurface(id: string) {
    const preset = SURFACE_PRESETS.find((entry) => entry.id === id);
    if (!preset || preset.id === "default") {
      this.clearSurface();
      return;
    }

    this.clearSurfaceValues();

    const hue = preset.hue ?? 0;
    const saturation = preset.saturation ?? 0;
    const root = document.documentElement;
    const tokens = this.getThemeColorTokens();
    const overrides = new Map<string, string>();

    // Read every token before writing any: a write between two reads makes the browser
    // compute the style of the whole page again, once per token.
    const style = getComputedStyle(root);
    for (const name of tokens) {
      const raw = style.getPropertyValue(name).trim();
      const parsed = parseColor(raw);
      if (!parsed) continue;
      const hsl = rgbToHsl(parsed);
      // Keep the primary/accent colors; tint only the neutral palette.
      if (hsl.s > 30 && !NEUTRAL_TOKEN.test(name)) continue;
      const hex = tint(parsed, hue, saturation);
      const tinted = hexToRgb(hex);
      const value =
        parsed.a < 1
          ? `rgba(${tinted.r}, ${tinted.g}, ${tinted.b}, ${parsed.a})`
          : hex;
      overrides.set(name, value);
    }
    overrides.forEach((value, name) => root.style.setProperty(name, value));

    this.surfaceOverrideNames = Array.from(overrides.keys());
    localStorage.setItem("anywhereSurface", preset.id);
    this.updatePanelState();
  }

  private getThemeColorTokens(): string[] {
    if (this.themeColorTokens) return this.themeColorTokens;

    const names = new Set<string>();
    // The themes are inside `@layer anywhere-ui` (#389), so grouping rules are searched too.
    const collect = (rules: CSSRuleList) => {
      for (const rule of Array.from(rules)) {
        const styleRule = rule as CSSStyleRule;
        if (styleRule.selectorText === undefined) {
          const nested = (rule as CSSGroupingRule).cssRules;
          if (nested) collect(nested);
        } else if (styleRule.selectorText.includes("[data-theme")) {
          for (const name of Array.from(styleRule.style)) {
            if (name.startsWith("--")) names.add(name);
          }
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collect(sheet.cssRules);
      } catch {
        // a stylesheet from another origin
      }
    }
    const tokens = Array.from(names);
    // not kept while the theme stylesheet is still loading
    if (tokens.length) this.themeColorTokens = tokens;
    return tokens;
  }

  private clearSurfaceValues() {
    const names = this.surfaceOverrideNames.length
      ? this.surfaceOverrideNames
      : [
      "--surface-a",
      "--surface-b",
      "--surface-c",
      "--surface-d",
      "--surface-e",
      "--surface-f",
      "--surface-0",
      "--surface-50",
      "--surface-100",
      "--surface-200",
      "--surface-300",
      "--surface-400",
      "--surface-500",
      "--surface-600",
      "--surface-700",
      "--surface-800",
      "--surface-900",
      "--surface-ground",
      "--surface-section",
      "--surface-card",
      "--surface-overlay",
      "--surface-border",
      "--surface-hover",
    ];
    names.forEach((name) => document.documentElement.style.removeProperty(name));
    this.surfaceOverrideNames = [];
  }

  private clearSurface() {
    this.clearSurfaceValues();
    localStorage.removeItem("anywhereSurface");
    this.updatePanelState();
  }

  private applyDesign(id: string) {
    const preset = DESIGN_PRESETS.find((entry) => entry.id === id);
    if (!preset) return;
    const root = document.documentElement;
    if (preset.id === "default") root.removeAttribute("data-design");
    else root.setAttribute("data-design", preset.id);
    localStorage.setItem("anywhereDesign", preset.id);
    this.updatePanelState();
  }

  private applyStyle(id: string) {
    const preset = STYLE_PRESETS.find((entry) => entry.id === id);
    if (!preset) return;
    const root = document.documentElement;
    root.classList.remove("style-compact", "style-editorial");
    if (preset.id !== "default") root.classList.add(`style-${preset.id}`);
    localStorage.setItem("anywhereStyle", preset.id);
    this.updatePanelState();
  }

  /**
   * Device mode of the whole showcase (Auto / Mobile / Desktop), saved like the
   * theme; theme-boot.js passes it to the components on the next load.
   */
  private applyDeviceMode(mode: string) {
    if (!["auto", "mobile", "desktop"].includes(mode)) return;
    (window as any).AnywhereUI?.setDeviceMode?.(mode);
    this.storage?.setItem("anywhereDeviceMode", mode);
    this.updatePanelState();
  }

  private updatePanelState() {
    const current = document.documentElement.getAttribute("data-theme") || "";
    const family = THEME_FAMILIES.find(
      (entry) => entry.light === current || entry.dark === current
    );
    const customPrimary = localStorage.getItem("anywherePrimaryColor");

    this.element.querySelectorAll("[data-theme-family]").forEach((el) => {
      el.classList.toggle(
        "active",
        !!family && el.getAttribute("data-theme-family") === family.id
      );
    });
    this.element.querySelectorAll("[data-mode]").forEach((el) => {
      el.classList.toggle(
        "active",
        el.getAttribute("data-mode") === (current.includes("dark") ? "dark" : "light")
      );
    });
    const design = localStorage.getItem("anywhereDesign") || "default";
    this.element.querySelectorAll("[data-design]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-design") === design);
    });
    const style = localStorage.getItem("anywhereStyle") || "default";
    this.element.querySelectorAll("[data-style]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-style") === style);
    });
    const deviceMode = localStorage.getItem("anywhereDeviceMode") || "auto";
    this.element.querySelectorAll("[data-device-mode]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-device-mode") === deviceMode);
    });
    const surface = localStorage.getItem("anywhereSurface") || "default";
    this.element.querySelectorAll("[data-surface]").forEach((el) => {
      el.classList.toggle(
        "active",
        el.getAttribute("data-surface") === surface
      );
    });
    this.element.querySelectorAll(".primary-swatch").forEach((el) => {
      el.classList.toggle(
        "active",
        !!customPrimary && el.getAttribute("data-primary") === customPrimary
      );
    });
  }

  private selectFamily(id: string) {
    const family = THEME_FAMILIES.find((entry) => entry.id === id);
    if (!family) return;
    const current = document.documentElement.getAttribute("data-theme") || "";
    this.clearPrimary();
    this.clearSurface();
    this.changeTheme(current.includes("dark") ? family.dark : family.light);
  }

  private setMode(mode: string) {
    const current = document.documentElement.getAttribute("data-theme") || "";
    const family = THEME_FAMILIES.find(
      (entry) => entry.light === current || entry.dark === current
    );
    const target = family
      ? mode === "dark"
        ? family.dark
        : family.light
      : mode === "dark"
        ? THEME_FAMILIES[0].dark
        : THEME_FAMILIES[0].light;
    if (target !== current) {
      this.changeTheme(target);
      const surface = localStorage.getItem("anywhereSurface");
      if (surface && surface !== "default") this.applySurface(surface);
    }
  }

  updateAppThemeImage(theme: string) {
    const appThemeImage = document.querySelector(".app-theme img");
    if (!appThemeImage) return;
    (
      appThemeImage as HTMLImageElement
    ).src = `assets/images/themes/${this.logoMap[theme]}`;
    (appThemeImage.parentNode as HTMLElement).setAttribute("title", theme);
  }

  buyMeACoffeeStyleChange() {
    // The coffee button is now a themed link; nothing to recolor.
    if (!document.querySelector(".bmc-btn")) return;

    // Get the primary color from the CSS variable
    var primaryColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--primary-color")
      .trim();
    var primaryTextColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--primary-color-text")
      .trim();

    (document.querySelector(".bmc-btn") as HTMLElement).style.setProperty(
      "height",
      "40px",
      "important"
    );
    (document.querySelector(".bmc-btn") as HTMLElement).style.setProperty(
      "font-size",
      "24px",
      "important"
    );
    (document.querySelector(".bmc-btn") as HTMLElement).style.setProperty(
      "line-height",
      "normal",
      "important"
    );
    // Set the background color of the Buy Me a Coffee button
    (document.querySelector(".bmc-btn") as HTMLElement).style.setProperty(
      "background-color",
      primaryColor,
      "important"
    );
    (document.querySelector(".bmc-btn") as HTMLElement).style.setProperty(
      "color",
      primaryTextColor,
      "important"
    );
  }

  render() {
    return (
      <div class="layout-config">
        <div class="layout-config-content-wrapper">
          <a tabindex="0" class="layout-config-button" aria-hidden="true"></a>
          <div class="layout-config-content">
            <div class="layout-config-header">
              <h4>Theme settings</h4>
              <button
                type="button"
                class="layout-config-close"
                title="Close"
                aria-label="Close theme settings"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div class="layout-config-section">
              <h5>Primary</h5>
              <div class="primary-swatches">
                {PRIMARY_COLORS.map((color) => (
                  <button
                    type="button"
                    class="primary-swatch"
                    data-primary={color.value}
                    title={color.label}
                    aria-label={color.label}
                    style={{ "--swatch": color.value } as any}
                  ></button>
                ))}
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Surface</h5>
              <div class="segmented">
                {SURFACE_PRESETS.map((surface) => (
                  <button
                    type="button"
                    class="segmented__item"
                    data-surface={surface.id}
                  >
                    {surface.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Theme</h5>
              <div class="segmented">
                {THEME_FAMILIES.map((family) => (
                  <button
                    type="button"
                    class="segmented__item"
                    data-theme-family={family.id}
                  >
                    {family.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Mode</h5>
              <div class="segmented">
                <button type="button" class="segmented__item" data-mode="light">
                  Light
                </button>
                <button type="button" class="segmented__item" data-mode="dark">
                  Dark
                </button>
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Design</h5>
              <div class="segmented">
                {DESIGN_PRESETS.map((design) => (
                  <button
                    type="button"
                    class="segmented__item"
                    data-design={design.id}
                  >
                    {design.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Style</h5>
              <div class="segmented">
                {STYLE_PRESETS.map((style) => (
                  <button
                    type="button"
                    class="segmented__item"
                    data-style={style.id}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="layout-config-section">
              <h5>Device mode</h5>
              <div class="segmented">
                {["auto", "mobile", "desktop"].map((mode) => (
                  <button type="button" class="segmented__item" data-device-mode={mode}>
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div class="layout-config-section layout-config-section--row">
              <h5>Ripple effect</h5>
              <any-input-switch
                id="ripple-switch"
                checked={this.rippleSwitchChecked}
              ></any-input-switch>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
