import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_ROWS, SORT_COLUMNS } from "../demo-data";

@Component({
  tag: "data-table-column-reorder",
  shadow: false,
  scoped: true,
})
export class DataTableColumnReorder {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() order: string[] = [];
  @State() lastMove = "Drag a header, or focus it and press Alt+Arrow Left/Right";

  public code: any = {
    basic: `<any-data-table reorderable-columns></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="people" reorderable-columns></any-data-table>
  <p id="order-state">Order: name, role, status</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
table.columns = [
  { field: "name", header: "Name", sortable: true },
  { field: "role", header: "Role", sortable: true },
  { field: "status", header: "Status", align: "right" },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
];

// The table keeps the order in columnOrder (column keys) and reports moves.
const state = document.querySelector("#order-state");
table.addEventListener("aOnColumnReorder", (event) => {
  state.textContent = "Order: " + event.detail.columnOrder.join(", ");
});`,
  };

  render() {
    const order = this.order.length ? this.order : SORT_COLUMNS.map((column) => column.field);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>reorderableColumns</code> lets the user drag a header to a new place; a line
              shows where it will land and a click that ends a drag does not sort. From the
              keyboard, focus a header and press Alt+Arrow Left or Alt+Arrow Right. The order is
              kept in <code>columnOrder</code> as column keys and <code>aOnColumnReorder</code>{" "}
              reports every move. <code>reorderable: false</code> keeps a column in place, and
              pinned columns never move.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SORT_COLUMNS}
              value={DEMO_ROWS}
              reorderableColumns
              columnOrder={this.order}
              onAOnColumnReorder={(event) => {
                const { column, dropIndex, columnOrder } = event.detail;
                this.order = columnOrder;
                this.lastMove = `Moved ${column} to position ${dropIndex + 1}`;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Order: {order.join(", ")} · {this.lastMove}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-column-reorder"></app-code>
        </section>
      </Host>
    );
  }
}
