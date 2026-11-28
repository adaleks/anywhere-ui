import AbstractView from "../AbstractView.js";

const COMPONENTS = [
  {
    name: "Checkbox",
    path: "/checkbox",
    category: "Form",
    icon: "fa-solid:check-square",
    description: "Binary or grouped selection with a label and helper text.",
  },
  {
    name: "Dropdown",
    path: "/dropdown",
    category: "Form",
    icon: "fa-solid:list",
    description: "Select a single value from a list, with filtering and templating.",
  },
  {
    name: "InputSwitch",
    path: "/input-switch",
    category: "Form",
    icon: "fa-solid:toggle-on",
    description: "Toggle between two states, with labels and preselection.",
  },
  {
    name: "InputText",
    path: "/input-text",
    category: "Form",
    icon: "fa-solid:font",
    description: "Single line text input with icons, float label and clear button.",
  },
  {
    name: "InputTextarea",
    path: "/textarea",
    category: "Form",
    icon: "fa-solid:align-left",
    description: "Multi line text input with auto resize and float labels.",
  },
  {
    name: "InputNumber",
    path: "/input-number",
    category: "Form",
    icon: "fa-solid:hashtag",
    description: "Numeric input with formatting, currency, locale and steppers.",
  },
  {
    name: "Listbox",
    path: "/listbox",
    category: "Form",
    icon: "fa-solid:list-ul",
    description: "Select one or more values from a list, optionally grouped.",
  },
  {
    name: "MultiSelect",
    path: "/multiselect",
    category: "Form",
    icon: "fa-solid:list-check",
    description: "Pick multiple items with chips, filtering and virtual scrolling.",
  },
  {
    name: "RadioButton",
    path: "/radio-button",
    category: "Form",
    icon: "fa-solid:dot-circle",
    description: "Single choice inside a radio group, with disabled options.",
  },
  {
    name: "Button",
    path: "/button",
    category: "Button",
    icon: "fa-solid:hand-pointer",
    description: "Actions with icons, severities, sizes, badges and loading.",
  },
  {
    name: "VirtualScroller",
    path: "/virtual-scroller",
    category: "Data",
    icon: "fa-solid:stream",
    description: "Render very large lists efficiently, with lazy pages.",
  },
  {
    name: "TabView",
    path: "/tab-view",
    category: "Panel",
    icon: "fa-solid:table-columns",
    description: "Group content into tabs, with programmatic and disabled panels.",
  },
  {
    name: "Badge",
    path: "/badge",
    category: "Misc",
    icon: "fa-solid:tag",
    description: "Small status indicator, inline or positioned on an element.",
  },
  {
    name: "RippleEffect",
    path: "/ripple-effect",
    category: "Ripple",
    icon: "fa-solid:circle-notch",
    description: "Material style ripple ink for any host element.",
  },
];

const card = (component) => `
      <a class="overview-card" href="/#${component.path}" data-link
        data-search="${(component.name + " " + component.category + " " + component.description).toLowerCase()}">
        <span class="overview-card__icon"><i class="iconify" data-icon="${component.icon}"></i></span>
        <span class="overview-card__body">
          <span class="overview-card__title">${component.name}</span>
          <span class="overview-card__desc">${component.description}</span>
        </span>
        <span class="overview-card__tag">${component.category}</span>
      </a>`;

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Components");
  }

  async getHtml() {
    return `
<div class="content-section introduction">
  <div class="feature-intro">
    <h1>Components</h1>
    <p>Every AnywhereUI component, ready for Angular, React, Vue or plain HTML.</p>
  </div>
</div>
<div class="content-section overview">
  <div class="overview-toolbar">
    <input class="overview-filter" id="components-filter" type="search"
      placeholder="Filter components by name, category or feature…" />
    <span class="overview-count" id="components-count">${COMPONENTS.length} components</span>
  </div>
  <div class="overview-grid" id="components-grid">${COMPONENTS.map(card).join("")}
  </div>
  <p class="overview-empty" id="components-empty" hidden>No component matches that filter.</p>
</div>`;
  }

  executeScript() {
    const input = document.querySelector("#components-filter");
    const grid = document.querySelector("#components-grid");
    const count = document.querySelector("#components-count");
    const empty = document.querySelector("#components-empty");
    if (!input || !grid || !count) return;

    const cards = Array.from(grid.querySelectorAll(".overview-card"));
    const applyFilter = (value) => {
      const query = (value || "").trim().toLowerCase();
      let visible = 0;
      cards.forEach((item) => {
        const match = !query || item.dataset.search.includes(query);
        item.hidden = !match;
        if (match) visible++;
      });
      count.textContent =
        visible === cards.length
          ? `${cards.length} components`
          : `${visible} of ${cards.length} components`;
      if (empty) empty.hidden = visible !== 0;
    };

    input.addEventListener("input", (event) => applyFilter(event.target.value));
  }
}
