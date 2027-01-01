import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Card");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-card"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "card-demo" },
      { id: "media", label: "Media and footer", component: "card-demo" },
      { id: "slots", label: "Title and subtitle slots", component: "card-demo" },
      { id: "grid", label: "Cards in a grid", component: "card-demo" },
      { id: "tokens", label: "Styling with tokens", component: "card-demo" },
      { id: "mobile", label: "Mobile", component: "card-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Card/Card.html").then((data) => {
      return data.text();
    });
  }
}
