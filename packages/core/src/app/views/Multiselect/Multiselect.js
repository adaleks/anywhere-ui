import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("MultiSelect");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-multiselect"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "ms-basic",
      },
      {
        id: "chips",
        label: "Chips",
        component: "ms-chips",
      },
      {
        id: "template",
        label: "Templating",
        component: "ms-template",
      },
      {
        id: "virtual",
        label: "Virtual Scroll",
        component: "ms-virtual",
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
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "multiselect-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Multiselect/Multiselect.html").then((data) => {
      return data.text();
    });
  }
}
