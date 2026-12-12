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
    basic: `<any-data-table [columns]="columns" [value]="rows" sortField="name"></any-data-table>`,
    html: `<any-data-table
  [columns]="columns"
  [value]="rows"
  sortField="name"
  [sortOrder]="1"
  (aOnSortChange)="onSort($event)"
></any-data-table>`,
    javascript: `const table = document.querySelector("any-data-table");
table.sortField = "name";
table.sortOrder = 1;
table.addEventListener("sortChange", (event) => {
  console.log(event.detail.field, event.detail.order);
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
