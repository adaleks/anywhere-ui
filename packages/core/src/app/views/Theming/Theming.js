import AbstractView from "../AbstractView.js";

import { THEMES } from "../../data/themes.js";

const TOKENS = [
  ["--primaryColor", "Main brand color used by buttons, highlights and links."],
  ["--primaryDarkColor", "Darker brand color for hover and active states."],
  ["--surface-a", "Base surface (cards, topbar, footer)."],
  ["--surface-b", "Page background."],
  ["--surface-c", "Subtle hover background."],
  ["--surface-border", "Borders between surfaces."],
  ["--text-color", "Primary text color."],
  ["--text-color-secondary", "Muted text and helper copy."],
];

// Size tokens that switch to touch values in mobile mode (themes/anywhere.mobile.scss).
const MOBILE_TOKENS = [
  ["fontSize", "Component text; 16px keeps iOS from zooming into inputs."],
  ["inputPadding", "Text inputs, selects and pickers."],
  ["buttonPadding", "Buttons with a label."],
  ["buttonIconOnlyWidth", "Icon-only buttons."],
  ["inputListItemPadding", "Rows in lists, dropdowns and menus."],
  ["checkboxWidth", "Checkbox box."],
  ["radiobuttonWidth", "Radio button."],
  ["inputSwitchWidth", "Switch track."],
];

const capitalize = (name) => name.charAt(0).toUpperCase() + name.slice(1);

const card = (theme) => `
      <button type="button" class="theme-card" data-theme-value="${theme.value}" data-mode="${theme.mode}">
        <span class="theme-swatch"
          style="background: linear-gradient(135deg, ${theme.surface} 0%, ${theme.surface} 55%, ${theme.primary} 55%, ${theme.primary} 100%)">
          <span class="theme-swatch__dot" style="background: ${theme.primary}"></span>
        </span>
        <span class="theme-card__body">
          <span class="theme-card__title">${theme.label}</span>
          <span class="theme-card__meta">${theme.mode} · ${theme.value || "default"}</span>
        </span>
      </button>`;

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Theming");
  }

  async getHtml() {
    return `
<div class="content-section introduction">
  <div class="feature-intro">
    <h1>Theming</h1>
    <p>Every component is styled through CSS variables, so a theme is just a set of tokens.</p>
  </div>
</div>
<div class="content-section overview">
  <div class="overview-toolbar">
    <span class="overview-count">Pick a theme — it is applied to the whole site immediately.</span>
  </div>
  <div class="theme-grid" id="theme-grid">${THEMES.map(card).join("")}
  </div>

  <h2 class="theming-subtitle">Theme tokens</h2>
  <p class="overview-count">The tokens below are the contract between the themes and the components.</p>
  <div class="token-list">
${TOKENS.map(
  ([token, description]) => `    <div class="token-row"><code>${token}</code><span>${description}</span></div>`
).join("\n")}
  </div>

  <h2 class="theming-subtitle" id="mobile-tokens">Mobile tokens</h2>
  <p class="overview-count">
    In <a href="/#/mobile" data-link>mobile mode</a> these size tokens switch to touch values (44px
    targets, 16px text) and back to the theme's desktop values in desktop mode. Override
    <code>--mobile&lt;Token&gt;</code> (for example <code>--mobileInputPadding</code>) to tune them.
    The values below follow the selected theme.
  </p>
  <div class="token-list" id="mobile-token-list">
${MOBILE_TOKENS.map(
  ([token, description]) => `    <div class="token-row" data-token="${token}">
      <code>--${token}</code>
      <span class="token-row__values"><span data-desktop></span> → <strong data-mobile></strong></span>
      <span>${description}</span>
    </div>`
).join("\n")}
  </div>
</div>`;
  }

  executeScript() {
    const fillMobileTokens = () => {
      const styles = getComputedStyle(document.documentElement);
      document.querySelectorAll("#mobile-token-list [data-token]").forEach((row) => {
        const name = capitalize(row.dataset.token);
        row.querySelector("[data-desktop]").textContent =
          styles.getPropertyValue(`--desktop${name}`).trim() || "—";
        row.querySelector("[data-mobile]").textContent =
          styles.getPropertyValue(`--mobile${name}`).trim() || "—";
      });
    };
    fillMobileTokens();

    const grid = document.querySelector("#theme-grid");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".theme-card"));

    const current = document.documentElement.getAttribute("data-theme") || "";
    const markActive = (value) => {
      cards.forEach((card) => {
        card.classList.toggle("active", card.dataset.themeValue === value);
      });
    };
    markActive(current);

    const apply = (value) => {
      const html = document.documentElement;
      const wrapper = document.querySelector(".layout-wrapper");
      const isDark = value.includes("dark");
      if (value) {
        html.setAttribute("data-theme", value);
        localStorage.setItem("anywhereTheme", value);
      } else {
        html.removeAttribute("data-theme");
        localStorage.removeItem("anywhereTheme");
      }
      wrapper?.classList.toggle("layout-wrapper-dark", isDark);
      wrapper?.classList.toggle("layout-wrapper-light", !isDark);
      markActive(value);
      fillMobileTokens();
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => apply(card.dataset.themeValue));
    });
  }
}
