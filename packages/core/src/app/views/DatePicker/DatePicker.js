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
      { id: "time", label: "Time", component: "date-picker-p0-demo" },
      { id: "time-only", label: "Time only", component: "date-picker-p0-demo" },
      { id: "month-year", label: "Month and year", component: "date-picker-p0-demo" },
      { id: "inline", label: "Inline", component: "date-picker-p0-demo" },
      { id: "multiple-months", label: "Multiple months", component: "date-picker-p1-demo" },
      { id: "week-numbers", label: "Week numbers", component: "date-picker-p1-demo" },
      { id: "date-template", label: "Date template", component: "date-picker-p1-demo" },
      { id: "footer-template", label: "Footer template", component: "date-picker-p1-demo" },
      { id: "presets", label: "Presets", component: "date-picker-p0-demo" },
      { id: "keyboard", label: "Keyboard", component: "date-picker-p0-demo" },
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
        component: "date-picker-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/DatePicker/DatePicker.html").then((data) => {
      return data.text();
    });
  }
}
