import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("DatePicker");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-date-picker"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "date-picker-basic" },
      { id: "range", label: "Range", component: "date-picker-range" },
      { id: "minmax", label: "Min and max", component: "date-picker-minmax" },
      { id: "disabled", label: "Disabled dates", component: "date-picker-disabled" },
      { id: "locale", label: "Locale", component: "date-picker-locale" },
      { id: "footer", label: "Footer actions", component: "date-picker-footer" },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/DatePicker/DatePicker.html").then((data) => {
      return data.text();
    });
  }
}
