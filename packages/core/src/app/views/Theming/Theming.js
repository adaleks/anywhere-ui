import AbstractView from "../AbstractView.js";

import { SEED_GROUPS } from "../../data/seed-tokens.js";
import { THEMES } from "../../data/themes.js";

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

// The primary and surface scales: one chip per step, the full name in its title.
const palette = (group) => `<div class="token-palette" data-seed-group="${group.id}">
${group.tokens
  .map(
    (token) => `    <div class="token-chip" data-seed="${token.name}" title="${token.name}: ${token.description}">
      <span class="token-chip__swatch token-row__swatch" style="background: var(${token.name})"></span>
      <code>${token.name.replace(`--any-${group.id}-`, "")}</code>
      <span class="token-chip__value" data-value></span>
    </div>`
  )
  .join("\n")}
  </div>
  <p class="overview-count token-palette__legend">${group.tokens[0].name.replace(/-[^-]+$/, "-")}&lt;step&gt;${group.legend ? ` · ${group.legend}` : ""}</p>`;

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
    <p>Every component is styled through CSS variables, so a theme is just a set of seed tokens.</p>
    <div data-page-changes></div>
  </div>
</div>
<div class="content-section overview">
  <div class="overview-toolbar">
    <span class="overview-count">Pick a theme — it is applied to the whole site immediately.</span>
  </div>
  <div class="theme-grid" id="theme-grid">${THEMES.map(card).join("")}
  </div>

  <h2 class="theming-subtitle" id="seed-tokens">Seed tokens</h2>
  <p class="overview-count">
    A theme is a small set of public seed tokens: a primary palette, a surface scale, text,
    border, highlight, focus, radius and font. Every component token (<code>--buttonBg</code>,
    <code>--inputBorder</code>, ...) derives from them, so changing a seed restyles every component.
    The older names (<code>--primaryColor</code>, <code>--surface-border</code>, <code>--text-color</code>, ...)
    keep working: they read the seeds too. The values below follow the selected theme.
  </p>
  <pre class="language-css"><code class="language-css">/* after the AnywhereUI stylesheet */
:root,
:root[data-theme] {
  --any-primary-500: #0f766e;
  /* hover and active: the named themes set
     their own, so set them with 500 */
  --any-primary-600: #0d655e;
  --any-primary-700: #0a524c;
  --any-primary-contrast: #ffffff;
  --any-radius: 6px;
}</code></pre>
  <p class="overview-count">
    Set the seeds on <code>:root</code> (the element that carries <code>data-theme</code>): the derived
    tokens are computed there, so a seed set on an inner element only reaches the components that read
    the seed itself.
  </p>
${SEED_GROUPS.map(
  (group) => `  <h3 class="token-group__title" id="seed-${group.id}">${group.title}</h3>
  <p class="overview-count">${group.description}</p>
  ${group.palette ? palette(group) : `<div class="token-list" data-seed-group="${group.id}">
${group.tokens
  .map(
    (token) => `    <div class="token-row" data-seed="${token.name}">
      ${token.swatch ? `<span class="token-row__swatch" style="background: var(${token.name})"></span>` : ""}
      <code>${token.name}</code>
      <span class="token-row__values" data-value></span>
      <span>${token.description}</span>
    </div>`
  )
  .join("\n")}
  </div>`}`
).join("\n")}

  <h2 class="theming-subtitle" id="mobile-tokens">Mobile tokens</h2>
  <p class="overview-count">
    In <a href="mobile" data-link>mobile mode</a> these size tokens switch to touch values (44px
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

    // A derived seed's custom property holds its formula (hsl(from ...)), so the colors
    // are resolved through a probe element and read back as pixels.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const probe = document.createElement("span");
    probe.hidden = true;
    const resolveColor = (name) => {
      probe.style.color = `var(${name})`;
      const color = getComputedStyle(probe).color;
      if (!context || !color) return "";
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
      if (a === 255) return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
      return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 100) / 100})`;
    };
    const fillSeedTokens = () => {
      document.body.appendChild(probe);
      const styles = getComputedStyle(document.documentElement);
      document.querySelectorAll("[data-seed]").forEach((row) => {
        const name = row.dataset.seed;
        const value = row.querySelector(".token-row__swatch")
          ? resolveColor(name)
          : styles.getPropertyValue(name).trim().replace(/\s+/g, " ");
        row.querySelector("[data-value]").textContent = value || "—";
      });
      probe.remove();
    };
    fillSeedTokens();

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
      fillSeedTokens();
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => apply(card.dataset.themeValue));
    });
  }
}
