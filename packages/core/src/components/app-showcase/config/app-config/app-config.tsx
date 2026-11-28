import { Component, h, Element, State } from "@stencil/core";
import { PRIMARY_COLORS, THEME_FAMILIES } from "../../../../app/data/themes";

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

const relativeLuminance = ({ r, g, b }: { r: number; g: number; b: number }) => {
  const channel = (value: number) => {
    const normalized = value / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

@Component({
  tag: "app-config",
  styleUrl: "app-config.scss",
  shadow: false,
  scoped: true,
})
export class AppConfig {
  @Element() element: HTMLElement;

  @State() rippleSwitchChecked = true;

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

    this.element.querySelectorAll("[data-mode]").forEach((el) => {
      el.addEventListener("click", () => {
        const mode = el.getAttribute("data-mode");
        if (mode) this.setMode(mode);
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

  private applyPrimary(hex: string) {
    const root = document.documentElement;
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb);
    const dark = hslToHex(hsl.h, hsl.s, clamp(hsl.l * 0.8, 8, 92));
    const darker = hslToHex(hsl.h, hsl.s, clamp(hsl.l * 0.62, 5, 88));
    const darkRgb = hexToRgb(dark);
    const darkerRgb = hexToRgb(darker);
    const set = (name: string, value: string) =>
      root.style.setProperty(name, value);

    set("--primaryColor", hex);
    set("--primary-color", hex);
    set("--primaryColorRGBValue", `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    set("--primaryDarkColor", dark);
    set("--primaryDarkColorRGBValue", `${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}`);
    set("--primaryDarkerColor", darker);
    set("--primaryDarkerColorRGBValue", `${darkerRgb.r}, ${darkerRgb.g}, ${darkerRgb.b}`);
    set("--primary-color-h", hsl.h.toFixed(1));
    set("--primary-color-s", `${hsl.s.toFixed(1)}%`);
    set("--primary-color-l", `${hsl.l.toFixed(1)}%`);
    const textColor =
      relativeLuminance(rgb) > 0.55 ? "#212529" : "#ffffff";
    set("--primaryTextColor", textColor);
    set("--primary-color-text", textColor);

    localStorage.setItem("anywherePrimaryColor", hex);
    this.updatePanelState();
  }

  private clearPrimary() {
    const root = document.documentElement;
    [
      "--primaryColor",
      "--primary-color",
      "--primary-color-text",
      "--primaryColorRGBValue",
      "--primaryDarkColor",
      "--primaryDarkColorRGBValue",
      "--primaryDarkerColor",
      "--primaryDarkerColorRGBValue",
      "--primary-color-h",
      "--primary-color-s",
      "--primary-color-l",
      "--primaryTextColor",
    ].forEach((name) => root.style.removeProperty(name));
    localStorage.removeItem("anywherePrimaryColor");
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
    if (target !== current) this.changeTheme(target);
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
