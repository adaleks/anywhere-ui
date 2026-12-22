import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Popover");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-popover"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "popover-basic",
      },
      {
        id: "positions",
        label: "Positions",
        component: "popover-positions",
      },
      {
        id: "form",
        label: "Form",
        component: "popover-examples",
      },
      {
        id: "dismissable",
        label: "Dismissable",
        component: "popover-examples",
      },
      {
        id: "target",
        label: "External target",
        component: "popover-examples",
      },
      {
        id: "persistent",
        label: "Persistent",
        component: "popover-examples",
      },
      { id: "mobile", label: "Mobile", component: "popover-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Popover/Popover.html").then((data) => data.text());
  }
}