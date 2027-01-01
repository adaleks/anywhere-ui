import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Fieldset");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-fieldset"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "fieldset-demo" },
      { id: "toggleable", label: "Toggleable", component: "fieldset-demo" },
      { id: "legend", label: "Legend slot", component: "fieldset-demo" },
      { id: "controlled", label: "Controlled", component: "fieldset-demo" },
      { id: "mobile", label: "Mobile", component: "fieldset-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Fieldset/Fieldset.html").then((data) => {
      return data.text();
    });
  }
}
