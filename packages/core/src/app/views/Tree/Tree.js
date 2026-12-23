import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Tree");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-tree"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "tree-basic" },
      { id: "selection", label: "Selection", component: "tree-selection" },
      { id: "checkbox", label: "Checkbox", component: "tree-checkbox" },
      { id: "disabled", label: "Disabled nodes", component: "tree-disabled" },
      { id: "mobile", label: "Mobile", component: "tree-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Tree/Tree.html").then((data) => data.text());
  }
}
