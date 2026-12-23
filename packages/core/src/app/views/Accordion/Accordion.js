import AbstractView from "../AbstractView.js";
export default class extends AbstractView {
  constructor(params) { super(params); this.setTitle("Accordion"); }
  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-accordion", "any-accordion-panel"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "accordion-basic" },
      { id: "multiple", label: "Multiple", component: "accordion-multiple" },
      { id: "collapsible", label: "Collapsible", component: "accordion-collapsible" },
      { id: "disabled", label: "Disabled", component: "accordion-disabled" },
      { id: "mobile", label: "Mobile", component: "accordion-mobile" },
    ];
  }
  async getHtml() { return fetch("app/views/Accordion/Accordion.html").then((r) => r.text()); }
}
