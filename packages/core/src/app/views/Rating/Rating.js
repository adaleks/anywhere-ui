import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Rating");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-rating"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "rating-demo" },
      { id: "stars", label: "Number of stars", component: "rating-demo" },
      { id: "cancel", label: "Cancel and read only", component: "rating-demo" },
      { id: "icons", label: "Custom icons", component: "rating-demo" },
      { id: "form", label: "Form", component: "rating-demo" },
      { id: "disabled", label: "Disabled", component: "rating-demo" },
      { id: "validation", label: "Validation", component: "form-validation-demo" },
      { id: "mobile", label: "Mobile", component: "rating-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Rating/Rating.html").then((data) => {
      return data.text();
    });
  }
}
