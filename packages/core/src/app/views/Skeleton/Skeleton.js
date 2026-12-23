import AbstractView from "../AbstractView.js";
export default class extends AbstractView {
  constructor(params) { super(params); this.setTitle("Skeleton"); }
  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-skeleton"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "skeleton-basic" },
      { id: "shapes", label: "Shapes", component: "skeleton-shapes" },
      { id: "animation", label: "Animation", component: "skeleton-animation" },
      { id: "sizes", label: "Sizes", component: "skeleton-sizes" },
      { id: "mobile", label: "Mobile", component: "skeleton-mobile" },
    ];
  }
  async getHtml() { return fetch("app/views/Skeleton/Skeleton.html").then((r) => r.text()); }
}
