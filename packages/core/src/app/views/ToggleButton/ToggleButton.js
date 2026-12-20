import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("ToggleButton");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-toggle-button"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "toggle-button-demo",
      },
      {
        id: "icons",
        label: "Icons",
        component: "toggle-button-demo",
      },
      {
        id: "sizes",
        label: "Sizes",
        component: "toggle-button-demo",
      },
      {
        id: "disabled",
        label: "Disabled and read-only",
        component: "toggle-button-demo",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "toggle-button-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/ToggleButton/ToggleButton.html").then((data) => {
      return data.text();
    });
  }
}
