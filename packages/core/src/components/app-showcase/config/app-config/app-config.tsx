import { Component, h, Element, State } from "@stencil/core";
import { THEMES } from "../../../../app/data/themes";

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

    this.element.querySelectorAll("[data-select-theme]").forEach((el) => {
      el.addEventListener("click", (event) => {
        const theme = (event.currentTarget as HTMLElement).getAttribute(
          "data-select-theme"
        );
        this.changeTheme(theme);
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
    const current = document.documentElement.getAttribute("data-theme") || "";
    this.element.querySelectorAll("[data-select-theme]").forEach((el) => {
      el.classList.toggle(
        "active",
        el.getAttribute("data-select-theme") === current
      );
    });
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
              <h5>Themes</h5>
              <div class="theme-swatches">
                {THEMES.map((theme) => (
                  <button
                    type="button"
                    class="theme-swatch"
                    data-select-theme={theme.value}
                    title={`${theme.label} (${theme.mode})`}
                    aria-label={theme.label}
                    style={{ "--swatch": theme.primary } as any}
                  ></button>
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
