import { Component, Host, Prop, State, h } from "@stencil/core";
import { EDIT_ROWS, ROW_EDIT_COLUMNS, describeChanges } from "../demo-data";

@Component({
  tag: "data-table-row-edit",
  shadow: false,
  scoped: true,
})
export class DataTableRowEdit {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rows: any[] = EDIT_ROWS;
  @State() status = "Press the pencil button of a row to edit it";

  public code: any = {
    basic: `<any-data-table edit-mode="row" data-key="id"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="team" edit-mode="row" data-key="id"></any-data-table>
  <p id="row-edit-state">Press the pencil button of a row to edit it</p>
</div>`,
    javascript: `const table = document.querySelector("#team");
const roles = ["Engineer", "Designer", "Manager", "Analyst"].map((role) => ({ label: role, value: role }));
const money = (value) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

table.columns = [
  { field: "name", header: "Name", editor: "text", required: true, minWidth: 160 },
  { field: "role", header: "Role", editor: "dropdown", editorProps: { options: roles }, minWidth: 140 },
  {
    field: "salary",
    header: "Salary",
    editor: "number",
    editorProps: { mode: "currency", currency: "USD", locale: "en-US", maxFractionDigits: 0 },
    validator: (value) => (value > 0 ? null : "Salary must be above 0"),
    align: "right",
    minWidth: 130,
    body: (row) => money(row.salary),
  },
  { field: "remote", header: "Remote", editor: "checkbox", align: "center", body: (row) => (row.remote ? "Yes" : "No") },
  // Edit, then Save and Cancel; pinned so they stay in view on narrow screens.
  { rowEditor: true, frozen: "end" },
];
table.value = [
  { id: 1, name: "Ada Lovelace", role: "Engineer", salary: 82000, remote: true },
  { id: 2, name: "Grace Hopper", role: "Manager", salary: 91000, remote: false },
  { id: 3, name: "Linus Torvalds", role: "Engineer", salary: 76000, remote: true },
  { id: 4, name: "Margaret Hamilton", role: "Analyst", salary: 99000, remote: false },
];

const state = document.querySelector("#row-edit-state");
table.addEventListener("aOnEditInit", (event) => {
  state.textContent = "Editing " + event.detail.row.name;
});
table.addEventListener("aOnEditComplete", (event) => {
  const { newRow, changes } = event.detail;
  const list = Object.entries(changes).map(([field, value]) => field + " → " + value);
  state.textContent = "Saved " + newRow.name + ": " + (list.join(", ") || "no changes");
});
table.addEventListener("aOnEditCancel", (event) => {
  state.textContent = "Cancelled " + event.detail.row.name;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>editMode="row"</code> edits every editable cell of a row together. A column with{" "}
              <code>rowEditor: true</code> shows an Edit button, and Save and Cancel while the row
              is edited; Enter in an editor saves and Escape cancels. All values are validated
              before the row is saved, and focus returns to the row's Edit button. Starting another
              row saves the open one first. <code>aOnEditInit</code>, <code>aOnEditComplete</code> and{" "}
              <code>aOnEditCancel</code> report each step.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={ROW_EDIT_COLUMNS}
              value={this.rows}
              editMode="row"
              dataKey="id"
              onAOnEditInit={(event) => (this.status = `Editing ${event.detail.row.name}`)}
              onAOnEditComplete={(event) => {
                const { newRow, changes, value } = event.detail;
                this.rows = value;
                this.status = `Saved ${newRow.name}: ${describeChanges(changes)}`;
              }}
              onAOnEditCancel={(event) => (this.status = `Cancelled ${event.detail.row.name}`)}
            ></any-data-table>
            <p class="any-data-table-demo-state">{this.status}</p>
          </div>
          <app-code code={this.code} selector="data-table-row-edit"></app-code>
        </section>
      </Host>
    );
  }
}
