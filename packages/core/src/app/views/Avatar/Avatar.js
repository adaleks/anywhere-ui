import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Avatar");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-avatar", "any-avatar-group"];
    this.appDoc.docs = [
      { id: "basic", label: "Basic", component: "avatar-demo" },
      { id: "size-shape", label: "Size and shape", component: "avatar-demo" },
      { id: "fallback", label: "Image fallback", component: "avatar-demo" },
      { id: "badge", label: "Badge", component: "avatar-demo" },
      { id: "group", label: "AvatarGroup", component: "avatar-demo" },
      { id: "mobile", label: "Mobile", component: "avatar-mobile" },
    ];
  }

  async getHtml() {
    return fetch("app/views/Avatar/Avatar.html").then((data) => {
      return data.text();
    });
  }
}
