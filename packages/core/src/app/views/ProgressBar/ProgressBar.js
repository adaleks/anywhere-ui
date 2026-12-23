import AbstractView from "../AbstractView.js";
export default class extends AbstractView {
  constructor(params) { super(params); this.setTitle("ProgressBar"); }
  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-progress-bar"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "progress-bar-basic" },
      { id: "indeterminate", label: "Indeterminate", component: "progress-bar-indeterminate" },
      { id: "label", label: "Label", component: "progress-bar-label" },
      { id: "custom", label: "Custom max", component: "progress-bar-custom" },
      { id: "animated", label: "Animated", component: "progress-bar-animated" },
      { id: "mobile", label: "Mobile", component: "progress-bar-mobile" },
    ];
  }
  async getHtml() { return fetch("app/views/ProgressBar/ProgressBar.html").then((r) => r.text()); }
}
