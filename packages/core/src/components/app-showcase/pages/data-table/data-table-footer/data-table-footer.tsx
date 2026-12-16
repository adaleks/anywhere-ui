import { Component, Host, Prop, State, h } from "@stencil/core";
import { ORDER_COLUMNS, ORDER_ROWS } from "../demo-data";

const money = (value: number) => (value == null ? "–" : `$${value.toFixed(2)}`);

const COLUMNS = ORDER_COLUMNS.map((column) =>
  column.field === "price"
    ? {
        ...column,
        body: (row: any) => money(row.price),
        aggregateFormat: (value: number) => money(value),
      }
    : column
);

@Component({
  tag: "data-table-footer",
  shadow: false,
  scoped: true,
})
export class DataTableFooter {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() pageOnly = false;
  @State() count = ORDER_ROWS.length;

  public code: any = {
    basic: `<any-data-table paginator rows="5"></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-filter-toolbar">
    <any-checkbox id="page-only" binary label="Aggregate the current page only"></any-checkbox>
  </div>
  <any-data-table id="orders" paginator rows="5"></any-data-table>
  <p id="footer-state">Aggregating 7 filtered rows</p>
</div>`,
    javascript: `const money = (value) => (value == null ? "–" : "$" + value.toFixed(2));
const table = document.querySelector("#orders");
table.columns = [
  { field: "item", header: "Item", sortable: true, filter: true, aggregate: "count", footer: "Items" },
  {
    field: "category",
    header: "Category",
    filter: true,
    filterOptions: [
      { label: "Accessories", value: "Accessories" },
      { label: "Displays", value: "Displays" },
      { label: "Video", value: "Video" },
    ],
  },
  { field: "quantity", header: "Qty", sortable: true, align: "right", aggregate: "sum", footer: "Total" },
  {
    field: "price",
    header: "Price",
    sortable: true,
    align: "right",
    body: (row) => money(row.price),
    // Built-in aggregates: count, sum, average, min, max, or (rows, field) => value.
    aggregate: "average",
    aggregateFormat: (value) => money(value),
    footer: "Avg",
  },
];
table.value = [
  { item: "Keyboard", category: "Accessories", quantity: 12, price: 49.9 },
  { item: 'Monitor 27"', category: "Displays", quantity: 4, price: 289 },
  { item: "USB-C dock", category: "Accessories", quantity: 7, price: 129.5 },
  { item: "Laptop stand", category: "Accessories", quantity: 9, price: 39 },
  { item: 'Monitor 32"', category: "Displays", quantity: 2, price: 449 },
  { item: "Webcam", category: "Video", quantity: 6, price: 89.99 },
  { item: "Ring light", category: "Video", quantity: 3, price: 59 },
];

const state = document.querySelector("#footer-state");
document.querySelector("#page-only").addEventListener("valueChange", (event) => {
  table.aggregateScope = event.detail.checked ? "page" : "filtered";
  state.textContent = event.detail.checked ? "Aggregating the current page" : "Aggregating the filtered rows";
});
table.addEventListener("filterChange", (event) => {
  state.textContent = \`Aggregating \${event.detail.filteredCount} filtered rows\`;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A column's <code>aggregate</code> adds a footer row: <code>count</code>,{" "}
              <code>sum</code>, <code>average</code>, <code>min</code>, <code>max</code> or a
              function of the rows. <code>footer</code> sets the label (or plain footer text)
              and <code>aggregateFormat</code> formats the value. Aggregates follow the filters
              across all pages; <code>aggregateScope="page"</code> limits them to the visible
              page.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-filter-toolbar">
              <any-checkbox
                binary
                label="Aggregate the current page only"
                checked={this.pageOnly}
                onValueChange={(event) => (this.pageOnly = event.detail.checked)}
              ></any-checkbox>
            </div>
            <any-data-table
              columns={COLUMNS}
              value={ORDER_ROWS}
              paginator
              rows={5}
              aggregateScope={this.pageOnly ? "page" : "filtered"}
              onFilterChange={(event) => (this.count = event.detail.filteredCount)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              {this.pageOnly
                ? "Aggregating the current page"
                : `Aggregating ${this.count} filtered ${this.count === 1 ? "row" : "rows"}`}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-footer"></app-code>
        </section>
      </Host>
    );
  }
}
