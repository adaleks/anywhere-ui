import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Tag");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-tag"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "tag-demo",
      },
      {
        id: "severity",
        label: "Severity",
        component: "tag-demo",
      },
      {
        id: "pill",
        label: "Pill and icons",
        component: "tag-demo",
      },
      {
        id: "template",
        label: "Custom content",
        component: "tag-demo",
      },
      {
        id: "table",
        label: "In a DataTable",
        component: "tag-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "tag-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Tag/Tag.html").then((data) => {
      return data.text();
    });
  }
}
