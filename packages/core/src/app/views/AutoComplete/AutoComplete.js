import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("AutoComplete");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-autocomplete"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "autocomplete-demo",
      },
      {
        id: "multiple",
        label: "Multiple",
        component: "autocomplete-demo",
      },
      {
        id: "dropdown",
        label: "Dropdown",
        component: "autocomplete-demo",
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
        component: "autocomplete-demo",
      },
      {
        id: "custom",
        label: "Custom value",
        component: "autocomplete-demo",
      },
      {
        id: "async",
        label: "Async search",
        component: "autocomplete-demo",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "autocomplete-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/AutoComplete/AutoComplete.html").then((data) => {
      return data.text();
    });
  }
}
