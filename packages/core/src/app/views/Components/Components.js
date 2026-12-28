import AbstractView from "../AbstractView.js";

import { COMPONENTS } from "../../data/components-meta.js";
import { appUrl } from "../../navigation.js";
import { badgeFor, releasedVersion } from "../../data/changes.js";
import { badgeHtml } from "../../page-changes.js";

/** A card; its change badge (#407) also makes "new", "updated" … filter terms. */
const card = (component) => {
  const badge = badgeFor(component.path, releasedVersion());
  const search = [component.name, component.category, component.description, badge?.label ?? ""].join(" ");
  return `
      <a class="overview-card" href="${appUrl(component.path)}" data-link
        data-search="${search.toLowerCase()}">
        <span class="overview-card__icon"><i class="iconify" data-icon="${component.icon}"></i></span>
        <span class="overview-card__body">
          <span class="overview-card__title">${component.name}${badge ? ` ${badgeHtml(badge)}` : ""}</span>
          <span class="overview-card__desc">${component.description}</span>
        </span>
        <span class="overview-card__tag">${component.category}</span>
      </a>`;
};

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
      placeholder="Filter by name, category, feature or &quot;new&quot;…" />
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
