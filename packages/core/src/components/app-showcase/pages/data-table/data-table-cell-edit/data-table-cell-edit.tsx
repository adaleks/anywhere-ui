import { Component, Host, Prop, State, h } from "@stencil/core";
import { CELL_EDIT_COLUMNS, EDIT_ROWS, describeChanges } from "../demo-data";

@Component({
  tag: "data-table-cell-edit",
  shadow: false,
  scoped: true,
})
export class DataTableCellEdit {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rows: any[] = EDIT_ROWS;
  @State() status = "Click a cell, or focus it and press Enter, to edit";

  public code: any = {
    basic: `<any-data-table edit-mode="cell" data-key="id"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="team" edit-mode="cell" data-key="id"></any-data-table>
  <p id="edit-state">Click a cell, or focus it and press Enter, to edit</p>
</div>`,
    javascript: `const table = document.querySelector("#team");
const roles = ["Engineer", "Designer", "Manager", "Analyst"].map((role) => ({ label: role, value: role }));
const day = (date) => date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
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
    // A message blocks saving and is shown under the editor.
    validator: (value) => (value > 0 ? null : "Salary must be above 0"),
    align: "right",
    minWidth: 130,
    body: (row) => money(row.salary),
  },
  { field: "start", header: "Start date", editor: "date", minWidth: 150, body: (row) => day(row.start) },
  {
    field: "remote",
    header: "Remote",
    editor: "checkbox",
    align: "center",
    minWidth: 90,
    body: (row) => (row.remote ? "Yes" : "No"),
  },
];
table.value = [
  { id: 1, name: "Ada Lovelace", role: "Engineer", salary: 82000, start: new Date(2018, 4, 14), remote: true },
  { id: 2, name: "Grace Hopper", role: "Manager", salary: 91000, start: new Date(2019, 8, 2), remote: false },
  { id: 3, name: "Linus Torvalds", role: "Engineer", salary: 76000, start: new Date(2020, 0, 20), remote: true },
  { id: 4, name: "Margaret Hamilton", role: "Analyst", salary: 99000, start: new Date(2021, 6, 5), remote: false },
];

// Enter or Tab saves (Tab moves to the next cell), Escape cancels.
const state = document.querySelector("#edit-state");
table.addEventListener("aOnEditComplete", (event) => {
  const { newRow, changes } = event.detail;
  const list = Object.entries(changes).map(([field, value]) => field + " → " + value);
  state.textContent = newRow.name + ": " + (list.join(", ") || "no changes");
  // The edited copy is already in table.value; save it to the server here.
});
table.addEventListener("aOnEditCancel", (event) => {
  state.textContent = "Cancelled " + event.detail.field + " of " + event.detail.row.name;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>editMode="cell"</code> edits one cell at a time in the columns with an{" "}
              <code>editor</code>: <code>text</code>, <code>number</code>, <code>dropdown</code>,{" "}
              <code>date</code> or <code>checkbox</code>, built from the package's own inputs and
              configured with <code>editorProps</code>. Click a cell, or focus it and press Enter or
              F2. Enter saves, Tab saves and moves to the next editable cell, Escape cancels and a
              click outside saves; picking an option, a day or toggling the checkbox saves at once.{" "}
              <code>required</code> and <code>validator</code> block an invalid value and show the
              message under the editor. The saved copy replaces the row in <code>value</code> and{" "}
              <code>aOnEditComplete</code> reports the changes.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={CELL_EDIT_COLUMNS}
              value={this.rows}
              editMode="cell"
              dataKey="id"
              onAOnEditComplete={(event) => {
                const { newRow, changes, value } = event.detail;
                this.rows = value;
                this.status = `${newRow.name}: ${describeChanges(changes)}`;
              }}
              onAOnEditCancel={(event) =>
                (this.status = `Cancelled ${event.detail.field} of ${event.detail.row.name}`)
              }
            ></any-data-table>
            <p class="any-data-table-demo-state">{this.status}</p>
          </div>
          <app-code code={this.code} selector="data-table-cell-edit"></app-code>
        </section>
      </Host>
    );
  }
}
