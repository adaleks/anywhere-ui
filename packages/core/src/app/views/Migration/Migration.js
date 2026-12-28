import AbstractView from "../AbstractView.js";
import { EVENT_SYNTAX } from "../../data/migration.js";
import { renderMigrationTables } from "../../migration-guide.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Migrating to 1.0");
  }

  async getHtml() {
    return fetch("app/views/Migration/Migration.html").then((data) => data.text());
  }

  executeScript() {
    const root = document.querySelector(".migration-guide");
    if (!root) return;
    renderMigrationTables(root);

    // the events table shows the names as the chosen framework writes them
    const syntax = root.querySelector("#migration-syntax");
    if (!syntax) return;
    syntax.options = EVENT_SYNTAX.map(({ id, label }) => ({ label, value: id }));
    syntax.allowEmpty = false;
    syntax.value = "html";
    syntax.addEventListener("valueChange", (event) => {
      if (event.detail?.value) renderMigrationTables(root, event.detail.value);
    });
  }
}
