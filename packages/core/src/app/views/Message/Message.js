import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Message");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-message"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "message-demo",
      },
      {
        id: "severity",
        label: "Severity",
        component: "message-demo",
      },
      {
        id: "content",
        label: "Icons and custom content",
        component: "message-demo",
      },
      {
        id: "closable",
        label: "Closable and life",
        component: "message-demo",
      },
      {
        id: "form",
        label: "In a form",
        component: "message-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "message-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Message/Message.html").then((data) => {
      return data.text();
    });
  }
}
