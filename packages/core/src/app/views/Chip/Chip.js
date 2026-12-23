import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Chip");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-chip"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "chip-demo",
      },
      {
        id: "icon",
        label: "Icon and image",
        component: "chip-demo",
      },
      {
        id: "removable",
        label: "Removable",
        component: "chip-demo",
      },
      {
        id: "template",
        label: "Custom content",
        component: "chip-demo",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "chip-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "chip-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Chip/Chip.html").then((data) => {
      return data.text();
    });
  }
}
