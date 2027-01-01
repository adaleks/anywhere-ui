import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Toolbar");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-toolbar"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "toolbar-demo" },
      { id: "groups", label: "Start, center and end", component: "toolbar-demo" },
      { id: "keyboard", label: "Keyboard", component: "toolbar-demo" },
      { id: "overflow", label: "Wrap or scroll", component: "toolbar-demo" },
      { id: "tokens", label: "Styling with tokens", component: "toolbar-demo" },
      { id: "mobile", label: "Mobile", component: "toolbar-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Toolbar/Toolbar.html").then((data) => {
      return data.text();
    });
  }
}
