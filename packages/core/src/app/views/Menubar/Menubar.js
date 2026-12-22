import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Menubar");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-menubar"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "menubar-basic",
      },
      {
        id: "commands",
        label: "Application commands",
        component: "menubar-commands",
      },
      {
        id: "nested",
        label: "Nested submenus",
        component: "menubar-examples",
      },
      {
        id: "icons",
        label: "Icons",
        component: "menubar-examples",
      },
      {
        id: "disabled",
        label: "Disabled items",
        component: "menubar-examples",
      },
      { id: "mobile", label: "Mobile", component: "menubar-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Menubar/Menubar.html").then((data) => data.text());
  }
}