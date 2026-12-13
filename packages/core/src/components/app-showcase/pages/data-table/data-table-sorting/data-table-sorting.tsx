import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_ROWS, SORT_COLUMNS } from "../demo-data";

@Component({
  tag: "data-table-sorting",
  shadow: false,
  scoped: true,
})
export class DataTableSorting {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() field = "name";
  @State() order: 1 | -1 = 1;

  public code: any = {
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table></any-data-table>
</div>`,
    javascript: `const columns = [
  { field: "name", header: "Name", sortable: true },
  { field: "role", header: "Role", sortable: true },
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
table.sortField = "name";
table.sortOrder = 1;

table.addEventListener("sortChange", (event) => {
  console.log("sort", event.detail.field, event.detail.order);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Click a sortable header to toggle ascending and descending order.
              The active column and direction remain visible in the header.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SORT_COLUMNS}
              value={DEMO_ROWS}
              sortField={this.field}
              sortOrder={this.order}
              onSortChange={(event) => {
                this.field = event.detail.field;
                this.order = event.detail.order;
              }}
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-sorting"></app-code>
        </section>
      </Host>
    );
  }
}
