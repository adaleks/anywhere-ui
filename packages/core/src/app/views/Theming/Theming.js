import AbstractView from "../AbstractView.js";

const THEMES = [
  {
    label: "Default violet",
    value: "",
    mode: "Light",
    primary: "#8f00ff",
    surface: "#ffffff",
  },
  {
    label: "Light purple",
    value: "anywhere-default-light-purple",
    mode: "Light",
    primary: "#9932cc",
    surface: "#ffffff",
  },
  {
    label: "Dark violet",
    value: "anywhere-default-dark-violet",
    mode: "Dark",
    primary: "#c75aae",
    surface: "#1e1e1e",
  },
  {
    label: "Dark purple",
    value: "anywhere-default-dark-purple",
    mode: "Dark",
    primary: "#966fd6",
    surface: "#1e1e1e",
  },
  {
    label: "Bootstrap 4 light blue",
    value: "bootstrap4-light-blue",
    mode: "Light",
    primary: "#007bff",
    surface: "#ffffff",
  },
  {
    label: "Bootstrap 4 light purple",
    value: "bootstrap4-light-purple",
    mode: "Light",
    primary: "#883cae",
    surface: "#ffffff",
  },
  {
    label: "Bootstrap 4 dark blue",
    value: "bootstrap4-dark-blue",
    mode: "Dark",
    primary: "#8dd0ff",
    surface: "#2a323d",
  },
  {
    label: "Bootstrap 4 dark purple",
    value: "bootstrap4-dark-purple",
    mode: "Dark",
    primary: "#c298d8",
    surface: "#2a323d",
  },
];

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
</div>`;
  }

  executeScript() {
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
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => apply(card.dataset.themeValue));
    });
  }
}
