import { Component, Host, Prop, State, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-selection",
  shadow: false,
  scoped: true,
})
export class DataTableSelection {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selection: any[] = [];

  public code: any = {
    basic: `<any-data-table selection-mode="multiple" data-key="name"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table selection-mode="multiple" data-key="name"></any-data-table>
</div>`,
    javascript: `const columns = [
  { field: "name", header: "Name" },
  { field: "role", header: "Role" },
  { field: "status", header: "Status" },
];
const rows = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
];

const table = document.querySelector("any-data-table");
table.columns = columns;
table.value = rows;
table.selectionMode = "multiple";
table.dataKey = "name";

// Shift+click selects a range: event.detail.type is "range".
table.addEventListener("rowSelectionChange", (event) => {
  console.log("selected rows", event.detail.selection);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Enable single or multiple selection. Use <code>dataKey</code> so
              selected rows stay identified after sorting or filtering. In multiple mode
              Shift+click (or Shift+Space on a focused row) selects every row between the last
              toggled row and this one.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={DEMO_ROWS}
              selectionMode="multiple"
              dataKey="name"
              selection={this.selection}
              onRowSelectionChange={(event) =>
                (this.selection = event.detail.selection)
              }
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Selected: {this.selection.map((row) => row.name).join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-selection"></app-code>
        </section>
      </Host>
    );
  }
}
