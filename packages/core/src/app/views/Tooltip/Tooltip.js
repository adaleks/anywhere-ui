import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Tooltip");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-tooltip"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "tooltip-basic",
      },
      {
        id: "positions",
        label: "Positions",
        component: "tooltip-positions",
      },
      {
        id: "delays",
        label: "Delays",
        component: "tooltip-examples",
      },
      {
        id: "api",
        label: "API",
        component: "tooltip-examples",
      },
      {
        id: "target",
        label: "External target",
        component: "tooltip-examples",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "tooltip-examples",
      },
      {
        id: "rich",
        label: "Rich content",
        component: "tooltip-examples",
      },
      { id: "mobile", label: "Mobile", component: "tooltip-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Tooltip/Tooltip.html").then((data) => data.text());
  }
}