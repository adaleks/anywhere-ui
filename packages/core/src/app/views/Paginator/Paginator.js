import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Paginator");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-paginator"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "paginator-basic",
      },
      {
        id: "rows",
        label: "Rows per page",
        component: "paginator-rows",
      },
      {
        id: "report",
        label: "Page report",
        component: "paginator-report",
      },
      {
        id: "controlled",
        label: "Controlled",
        component: "paginator-controlled",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "paginator-disabled",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "paginator-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Paginator/Paginator.html").then((data) => {
      return data.text();
    });
  }
}
