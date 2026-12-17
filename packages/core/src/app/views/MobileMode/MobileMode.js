import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Mobile Mode");
  }

  async getHtml() {
    return fetch("app/views/MobileMode/MobileMode.html").then((data) =>
      data.text()
    );
  }
}
