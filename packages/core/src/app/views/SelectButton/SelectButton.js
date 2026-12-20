import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("SelectButton");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-select-button"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "select-button-demo",
      },
      {
        id: "multiple",
        label: "Multiple",
        component: "select-button-demo",
      },
      {
        id: "template",
        label: "Icons and template",
        component: "select-button-demo",
      },
      {
        id: "disabled",
        label: "Disabled and read-only",
        component: "select-button-demo",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "select-button-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/SelectButton/SelectButton.html").then((data) => {
      return data.text();
    });
  }
}
