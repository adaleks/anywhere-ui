import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Divider");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-divider"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "divider-demo" },
      { id: "content", label: "Content and alignment", component: "divider-demo" },
      { id: "type", label: "Line style", component: "divider-demo" },
      { id: "vertical", label: "Vertical", component: "divider-demo" },
      { id: "mobile", label: "Mobile", component: "divider-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Divider/Divider.html").then((data) => {
      return data.text();
    });
  }
}
