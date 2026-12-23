import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Breadcrumb");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-breadcrumb"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "breadcrumb-basic",
      },
      {
        id: "icons",
        label: "Icons",
        component: "breadcrumb-icons",
      },
      {
        id: "separator",
        label: "Separator",
        component: "breadcrumb-examples",
      },
      {
        id: "links",
        label: "Links",
        component: "breadcrumb-examples",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "breadcrumb-examples",
      },
      {
        id: "long",
        label: "Long trail",
        component: "breadcrumb-examples",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "breadcrumb-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Breadcrumb/Breadcrumb.html").then((data) => data.text());
  }
}