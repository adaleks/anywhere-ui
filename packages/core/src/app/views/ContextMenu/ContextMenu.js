import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("ContextMenu");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-contextmenu"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "contextmenu-basic",
      },
      {
        id: "table",
        label: "Table row actions",
        component: "contextmenu-table",
      },
      {
        id: "nested",
        label: "Nested",
        component: "contextmenu-examples",
      },
      {
        id: "keyboard",
        label: "Keyboard",
        component: "contextmenu-examples",
      },
      {
        id: "disabled",
        label: "Disabled items",
        component: "contextmenu-examples",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "contextmenu-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/ContextMenu/ContextMenu.html").then((data) => data.text());
  }
}