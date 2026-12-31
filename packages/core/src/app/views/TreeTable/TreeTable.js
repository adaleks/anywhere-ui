import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("TreeTable");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-tree-table"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "tree-table-demo" },
      { id: "sort-filter", label: "Sorting and filtering", component: "tree-table-demo" },
      { id: "selection", label: "Selection", component: "tree-table-demo" },
      { id: "checkbox", label: "Checkbox selection", component: "tree-table-demo" },
      { id: "lazy", label: "Lazy children", component: "tree-table-demo" },
      { id: "templates", label: "Custom cells", component: "tree-table-demo" },
      { id: "states", label: "Disabled, empty and loading", component: "tree-table-demo" },
      { id: "mobile", label: "Mobile", component: "tree-table-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/TreeTable/TreeTable.html").then((data) => {
      return data.text();
    });
  }
}
