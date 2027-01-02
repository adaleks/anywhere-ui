import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("InputText");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-input-text"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "input-text-basic",
      },
      {
        id: "icons",
        label: "Icons",
        component: "input-text-icons",
      },
      {
        id: "float-label",
        label: "Float label",
        component: "form-field-demo",
      },
      {
        id: "field-icons",
        label: "Icons in the field",
        component: "form-field-demo",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "input-text-disabled",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "input-text-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/InputText/InputText.html").then((data) => {
      return data.text();
    });
  }
}
