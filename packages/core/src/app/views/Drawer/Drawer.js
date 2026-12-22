import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Drawer");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-drawer"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "drawer-basic",
      },
      {
        id: "positions",
        label: "Positions",
        component: "drawer-positions",
      },
      {
        id: "forms",
        label: "Forms",
        component: "drawer-examples",
      },
      {
        id: "templates",
        label: "Header and footer",
        component: "drawer-examples",
      },
      {
        id: "nonmodal",
        label: "Non-modal",
        component: "drawer-examples",
      },
      {
        id: "mask",
        label: "Dismissable mask",
        component: "drawer-examples",
      },
      {
        id: "no-close",
        label: "No close button",
        component: "drawer-examples",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "drawer-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Drawer/Drawer.html").then((data) => data.text());
  }
}