import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Pass Through");
  }

  async getHtml() {
    return fetch("app/views/PassThrough/PassThrough.html").then((data) =>
      data.text()
    );
  }
}
