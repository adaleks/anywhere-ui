import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Slider");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-slider"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "slider-demo",
      },
      {
        id: "range",
        label: "Range",
        component: "slider-demo",
      },
      {
        id: "step",
        label: "Step and ticks",
        component: "slider-demo",
      },
      {
        id: "vertical",
        label: "Vertical",
        component: "slider-demo",
      },
      {
        id: "input",
        label: "With InputNumber",
        component: "slider-demo",
      },
      {
        id: "disabled",
        label: "Disabled and read-only",
        component: "slider-demo",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "slider-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Slider/Slider.html").then((data) => {
      return data.text();
    });
  }
}
