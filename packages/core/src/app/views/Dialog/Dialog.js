import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Dialog");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-dialog"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "dialog-basic",
      },
      {
        id: "positions",
        label: "Positions",
        component: "dialog-positions",
      },
      {
        id: "forms",
        label: "Forms",
        component: "dialog-examples",
      },
      {
        id: "templates",
        label: "Templates",
        component: "dialog-examples",
      },
      {
        id: "mask",
        label: "Dismissable mask",
        component: "dialog-examples",
      },
      {
        id: "no-close",
        label: "No close button",
        component: "dialog-examples",
      },
      {
        id: "long-content",
        label: "Long content",
        component: "dialog-examples",
      },
      {
        id: "non-modal",
        label: "Non-modal",
        component: "dialog-examples",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "dialog-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Dialog/Dialog.html").then((data) => data.text());
  }
}