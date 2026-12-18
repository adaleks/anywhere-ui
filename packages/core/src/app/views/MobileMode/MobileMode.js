import AbstractView from "../AbstractView.js";
import { MOBILE_SHEET_SECTIONS } from "../../data/pass-through-sections.js";
import { MOBILE_SUPPORT } from "../../data/mobile-support.js";
import { COMPONENTS } from "../../data/components-meta.js";
import { appUrl } from "../../navigation.js";

/** Tags whose showcase page has another path (or that share a page). */
const PAGE_ALIASES = {
  "any-input-textarea": { path: "/textarea" },
  "any-radio-group": { path: "/radio-button", name: "RadioGroup" },
};

const componentFor = (tag) => {
  const alias = PAGE_ALIASES[tag];
  const path = alias?.path ?? `/${tag.replace(/^any-/, "")}`;
  const component = COMPONENTS.find((entry) => entry.path === path);
  return component && { ...component, name: alias?.name ?? component.name };
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

const CITIES = [
  { label: "Belgrade", value: "BEG" },
  { label: "Novi Sad", value: "NS" },
  { label: "Nis", value: "NI" },
  { label: "Kragujevac", value: "KG" },
  { label: "Subotica", value: "SU" },
];

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Mobile Mode");
  }

  async getHtml() {
    return fetch("app/views/MobileMode/MobileMode.html").then((data) =>
      data.text()
    );
  }

  executeScript() {
    this.setupPreview();
    this.renderSupport();
    this.setupSheetDemo();
  }

  setupPreview() {
    const target = document.querySelector("#preview-target");
    const preview = document.querySelector("#device-preview");
    if (!target || !preview) return;
    const SHEET = "/mobile#bottom-sheet-demo";
    target.options = [
      { label: "Bottom sheet demo", value: SHEET },
      ...COMPONENTS.map((component) => ({ label: component.name, value: component.path })),
    ];
    target.value = SHEET;
    target.addEventListener("valueChange", (event) => {
      const [path, section] = String(event.detail.value).split("#");
      preview.section = section || undefined;
      preview.path = path;
    });
  }

  renderSupport() {
    const list = document.querySelector("#mobile-support-list");
    if (!list) return;
    const groups = new Map();
    for (const entry of MOBILE_SUPPORT) {
      const key = entry.status === "supported" ? "Supported" : `Planned for ${entry.milestone}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(entry);
    }
    if (!groups.has("Supported")) groups.set("Supported", []);
    const order = [...groups.keys()].sort((a, b) =>
      a === "Supported" ? -1 : b === "Supported" ? 1 : a.localeCompare(b, undefined, { numeric: true })
    );
    list.innerHTML = order
      .map((key) => {
        const entries = groups.get(key);
        const items = entries.length
          ? entries
              .map((entry) => {
                const component = componentFor(entry.tag);
                const label = escapeHtml(component?.name ?? entry.tag);
                const issue = entry.issue ? ` <span class="mobile-support__issue">#${entry.issue}</span>` : "";
                return component
                  ? `<li><a href="${appUrl(component.path)}" data-link>${label}</a>${issue}</li>`
                  : `<li><code>${label}</code>${issue}</li>`;
              })
              .join("")
          : `<li class="mobile-support__empty">The pilot components arrive in 0.10.0.</li>`;
        return `<div class="mobile-support__group" data-status="${escapeHtml(key)}">
          <h3>${escapeHtml(key)} <span class="mobile-support__count">${entries.length}</span></h3>
          <ul>${items}</ul>
        </div>`;
      })
      .join("");
  }

  setupSheetDemo() {
    const overlay = document.querySelector("#sheet-demo");
    const list = document.querySelector("#sheet-list");
    const state = document.querySelector("#sheet-state");
    const table = document.querySelector("#sheet-pt");
    if (!overlay || !list || !state) return;
    if (table) table.sections = MOBILE_SHEET_SECTIONS;

    let selected = "none";
    let dismissed = "none";
    const show = () => {
      state.textContent = `Selected: ${selected} · Last dismiss: ${dismissed}`;
    };
    const open = (presentation) => {
      overlay.mobilePresentation = presentation;
      overlay.visible = true;
    };

    list.options = CITIES;
    // The sheet already frames the list.
    list.style.setProperty("--inputListBorder", "0");
    document.querySelector("#sheet-open")?.addEventListener("click", () => open("sheet"));
    document
      .querySelector("#sheet-open-fullscreen")
      ?.addEventListener("click", () => open("fullscreen"));
    list.addEventListener("valueChange", (event) => {
      selected = CITIES.find((city) => city.value === event.detail.value)?.label ?? "none";
      show();
      overlay.visible = false;
    });
    overlay.addEventListener("aOnDismiss", (event) => {
      dismissed = event.detail.reason;
      show();
      overlay.visible = false;
    });
  }
}
