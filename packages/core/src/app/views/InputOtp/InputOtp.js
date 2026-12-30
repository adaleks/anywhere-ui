import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("InputOtp");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-input-otp"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "input-otp-demo" },
      { id: "integer", label: "Length and digits", component: "input-otp-demo" },
      { id: "mask", label: "Mask", component: "input-otp-demo" },
      { id: "verify", label: "Verification form", component: "input-otp-demo" },
      { id: "disabled", label: "Disabled", component: "input-otp-demo" },
      { id: "validation", label: "Validation", component: "form-validation-demo" },
      { id: "mobile", label: "Mobile", component: "input-otp-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/InputOtp/InputOtp.html").then((data) => {
      return data.text();
    });
  }
}
