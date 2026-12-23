import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Toast");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-toast"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "toast-basic",
      },
      {
        id: "positions",
        label: "Positions",
        component: "toast-positions",
      },
      {
        id: "sticky",
        label: "Sticky",
        component: "toast-examples",
      },
      {
        id: "life",
        label: "Life",
        component: "toast-examples",
      },
      {
        id: "severity",
        label: "Severity",
        component: "toast-examples",
      },
      {
        id: "closable",
        label: "Closable",
        component: "toast-examples",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "toast-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Toast/Toast.html").then((data) => data.text());
  }
}