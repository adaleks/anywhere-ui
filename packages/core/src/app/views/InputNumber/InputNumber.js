import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("InputNumber");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-input-number"];
    this.appDoc.docs = [
      {
        id: "numeral",
        label: "Numeral",
        component: "input-number-numeral",
      },
      {
        id: "locale",
        label: "Locale",
        component: "input-number-locale",
      },
      {
        id: "currency",
        label: "Currency",
        component: "input-number-currency",
      },
      {
        id: "prefix-and-suffix",
        label: "Prefix & Suffix",
        component: "input-number-prefix-and-suffix",
      },
      {
        id: "buttons",
        label: "Buttons",
        component: "input-number-buttons",
      },
      {
        id: "vertical",
        label: "Vertical",
        component: "input-number-vertical",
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
        component: "input-number-disabled",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "input-number-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/InputNumber/InputNumber.html").then((data) => {
      return data.text();
    });
  }
}
