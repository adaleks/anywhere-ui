import AbstractView from "../AbstractView.js";
export default class extends AbstractView {
  constructor(params) { super(params); this.setTitle("ConfirmDialog"); }
  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-confirm-dialog"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "confirm-dialog-basic" },
      { id: "danger", label: "Danger", component: "confirm-dialog-danger" },
      { id: "labels", label: "Custom labels", component: "confirm-dialog-labels" },
      { id: "controlled", label: "Controlled", component: "confirm-dialog-controlled" },
      { id: "mobile", label: "Mobile", component: "confirm-dialog-mobile" },
    ];
  }
  async getHtml() { return fetch("app/views/ConfirmDialog/ConfirmDialog.html").then((r) => r.text()); }
}
