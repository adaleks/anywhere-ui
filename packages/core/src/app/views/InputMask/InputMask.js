import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("InputMask");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-input-mask"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "input-mask-demo" },
      { id: "mask", label: "Mask patterns", component: "input-mask-demo" },
      { id: "unmask", label: "Raw value", component: "input-mask-demo" },
      { id: "incomplete", label: "Incomplete values", component: "input-mask-demo" },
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
      { id: "disabled", label: "Disabled", component: "input-mask-demo" },
      { id: "validation", label: "Validation", component: "form-validation-demo" },
      { id: "mobile", label: "Mobile", component: "input-mask-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/InputMask/InputMask.html").then((data) => {
      return data.text();
    });
  }
}
