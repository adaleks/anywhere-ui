import { Component, Host, Prop, State, h } from "@stencil/core";
import { CHECKLIST_COLUMNS, CHECKLIST_ROWS } from "../demo-data";

@Component({
  tag: "data-table-reorder",
  shadow: false,
  scoped: true,
})
export class DataTableReorder {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rows: any[] = CHECKLIST_ROWS;
  @State() lastMove = "Drag a handle or focus it and press Arrow Up/Down";

  public code: any = {
    basic: `<any-data-table data-key="id"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="checklist" data-key="id"></any-data-table>
  <p id="order-state">Drag a handle or focus it and press Arrow Up/Down</p>
</div>`,
    javascript: `const table = document.querySelector("#checklist");
const state = document.querySelector("#order-state");

table.columns = [
  // The drag handle column needs no field.
  { rowReorder: true },
  { field: "step", header: "Step" },
  { field: "owner", header: "Owner" },
];
table.value = [
  { id: 1, step: "Freeze the branch", owner: "Ada" },
  { id: 2, step: "Run the full test suite", owner: "Grace" },
  { id: 3, step: "Update the changelog", owner: "Linus" },
  { id: 4, step: "Tag the release", owner: "Margaret" },
];

// The table sets value to the reordered rows and reports the move.
table.addEventListener("aOnRowReorder", (event) => {
  const { row, dragIndex, dropIndex } = event.detail;
  state.textContent = \`Moved "\${row.step}" from \${dragIndex + 1} to \${dropIndex + 1}\`;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A column with <code>rowReorder: true</code> renders a drag handle. Drag it with a
              pointer, or focus it and press Arrow Up or Arrow Down (Alt+Arrow Up/Down on a focused
              row works too). The table sets <code>value</code> to the reordered rows, emits{" "}
              <code>aOnRowReorder</code> with the old and new index and announces the new position to
              screen readers.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={CHECKLIST_COLUMNS}
              value={this.rows}
              dataKey="id"
              onAOnRowReorder={(event) => {
                const { row, dragIndex, dropIndex, value } = event.detail;
                this.rows = value;
                this.lastMove = `Moved "${row.step}" from ${dragIndex + 1} to ${dropIndex + 1}`;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">{this.lastMove}</p>
          </div>
          <app-code code={this.code} selector="data-table-reorder"></app-code>
        </section>
      </Host>
    );
  }
}
