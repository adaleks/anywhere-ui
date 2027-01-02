import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Password");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-password"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "password-demo",
      },
      {
        id: "toggle-mask",
        label: "Toggle mask",
        component: "password-demo",
      },
      {
        id: "feedback",
        label: "Feedback",
        component: "password-demo",
      },
      {
        id: "requirements",
        label: "Requirements",
        component: "password-demo",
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
        component: "password-demo",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "password-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Password/Password.html").then((data) => {
      return data.text();
    });
  }
}
