import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Menu");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-menu"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "menu-basic",
      },
      {
        id: "nested",
        label: "Nested submenus",
        component: "menu-nested",
      },
      {
        id: "icons",
        label: "Icons and disabled",
        component: "menu-examples",
      },
      {
        id: "scrollable",
        label: "Scrollable",
        component: "menu-examples",
      },
      {
        id: "events",
        label: "Events",
        component: "menu-examples",
      },
      { id: "mobile", label: "Mobile", component: "menu-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Menu/Menu.html").then((data) => data.text());
  }
}