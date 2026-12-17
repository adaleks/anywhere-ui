import AbstractView from "../AbstractView.js";
import { MOBILE_SHEET_SECTIONS } from "../../data/pass-through-sections.js";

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
