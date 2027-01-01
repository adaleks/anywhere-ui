import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Splitter");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-splitter", "any-splitter-panel"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "splitter-demo" },
      { id: "vertical", label: "Vertical", component: "splitter-demo" },
      { id: "limits", label: "Sizes and limits", component: "splitter-demo" },
      { id: "nested", label: "Nested", component: "splitter-demo" },
      { id: "state", label: "Saved sizes", component: "splitter-demo" },
      { id: "tokens", label: "Styling with tokens", component: "splitter-demo" },
      { id: "mobile", label: "Mobile", component: "splitter-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Splitter/Splitter.html").then((data) => {
      return data.text();
    });
  }
}
