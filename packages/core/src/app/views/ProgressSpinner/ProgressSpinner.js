import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("ProgressSpinner");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-progress-spinner"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "progress-spinner-demo" },
      { id: "appearance", label: "Size, stroke and color", component: "progress-spinner-demo" },
      { id: "speed", label: "Speed and reduced motion", component: "progress-spinner-demo" },
      { id: "loading", label: "Loading content", component: "progress-spinner-demo" },
      { id: "mobile", label: "Mobile", component: "progress-spinner-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/ProgressSpinner/ProgressSpinner.html").then((data) => {
      return data.text();
    });
  }
}
