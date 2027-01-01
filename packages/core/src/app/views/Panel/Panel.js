import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Panel");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-panel"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "panel-demo" },
      { id: "toggleable", label: "Toggleable", component: "panel-demo" },
      { id: "actions", label: "Header actions and footer", component: "panel-demo" },
      { id: "header", label: "Header slot", component: "panel-demo" },
      { id: "controlled", label: "Toggle and disabled", component: "panel-demo" },
      { id: "mobile", label: "Mobile", component: "panel-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Panel/Panel.html").then((data) => {
      return data.text();
    });
  }
}
