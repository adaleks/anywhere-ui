import { Component, Host, Prop, State, h } from "@stencil/core";
import { ORDER_ROWS } from "../demo-data";

type Layout = "stack" | "scroll";

const LAYOUT_OPTIONS = [
  { label: "Stack", value: "stack" },
  { label: "Scroll", value: "scroll" },
];

const COLUMNS = [
  { expander: true },
  { field: "item", header: "Item", sortable: true, filter: true },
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
  {
    field: "quantity",
    header: "Qty",
    sortable: true,
    filter: true,
    filterType: "numeric" as const,
    align: "right" as const,
    aggregate: "sum" as const,
    footer: "Total",
  },
  { field: "price", header: "Price", sortable: true, align: "right" as const },
];

const describeSort = (event: CustomEvent) =>
  event.detail?.field ? `${event.detail.field} ${event.detail.order === -1 ? "descending" : "ascending"}` : "none";

@Component({
  tag: "data-table-mobile",
  styleUrl: "data-table-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DataTableMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() layout: Layout = "stack";

  @State() selection: any[] = [];

  @State() page = 1;

  @State() search = "";

  @State() sort = "none";

  code: any = {
    basic: `<any-data-table device-mode="mobile" mobile-layout="stack"></any-data-table>`,

    html: `<div class="full-card">
  <any-select-button id="layout" aria-label="Mobile layout" allow-empty="false" size="small"></any-select-button>
  <any-data-table
    id="orders"
    device-mode="mobile"
    mobile-layout="stack"
    selection-mode="multiple"
    data-key="item"
    show-column-chooser
    paginator
    rows="3"
  >
    <any-input-text slot="toolbar" id="orders-search" placeholder="Search orders"></any-input-text>
  </any-data-table>
  <p id="orders-state">Layout: stack, 0 selected, page 1, sort: none</p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Cards on phones, the full table elsewhere.
setDeviceMode("auto");

const table = document.getElementById("orders");
const layout = document.getElementById("layout");
const state = document.getElementById("orders-state");
const search = document.getElementById("orders-search");

// Sortable and filterable columns: in the stack layout the Sort and Filter
// buttons open them in a bottom sheet, like the Columns chooser.
table.columns = [
  { expander: true },
  { field: "item", header: "Item", sortable: true, filter: true },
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
  { field: "quantity", header: "Qty", sortable: true, filter: true, filterType: "numeric", align: "right", aggregate: "sum", footer: "Total" },
  { field: "price", header: "Price", sortable: true, align: "right" },
];
table.value = [
  { item: "Keyboard", category: "Accessories", quantity: 12, price: 49.9 },
  { item: "Monitor 27\\"", category: "Displays", quantity: 4, price: 289 },
  { item: "USB-C dock", category: "Accessories", quantity: 7, price: 129.5 },
  { item: "Laptop stand", category: "Accessories", quantity: 9, price: 39 },
  { item: "Monitor 32\\"", category: "Displays", quantity: 2, price: 449 },
  { item: "Webcam", category: "Video", quantity: 6, price: 89.99 },
  { item: "Ring light", category: "Video", quantity: 3, price: 59 },
];
table.rowExpansion = (row) => \`\${row.quantity} × \${row.item} at \${row.price} each\`;

layout.options = [
  { label: "Stack", value: "stack" },
  { label: "Scroll", value: "scroll" },
];
layout.value = "stack";

// the search field takes the toolbar's full line on a phone
search.inputStyle = { width: "100%" };
search.addEventListener("valueChange", (event) => {
  table.globalFilter = event.detail || "";
});

let page = 1;
let sort = "none";
const render = () => {
  state.textContent = \`Layout: \${table.mobileLayout}, \${table.selection.length} selected, page \${page}, sort: \${sort}\`;
};
table.addEventListener("sortChange", (event) => {
  sort = event.detail.field
    ? \`\${event.detail.field} \${event.detail.order === -1 ? "descending" : "ascending"}\`
    : "none";
  render();
});
layout.addEventListener("valueChange", (event) => {
  table.mobileLayout = event.detail.value; // "stack" (cards) | "scroll" (pinned first column)
  render();
});
table.addEventListener("rowSelectionChange", render);
table.addEventListener("pageChange", (event) => {
  page = event.detail.page;
  render();
});`,
  };

  private readonly expansion = (row: any) =>
    `${row.quantity} × ${row.item} at ${row.price} each`;

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the table follows <code>mobileLayout</code>. <code>stack</code>{" "}
              (default) shows every row as a card: the selection checkbox, expander and row
              editor share its first line, every value carries its column header as a label,
              the header row gives way to a "Select all" bar and the footer becomes a summary
              card. <code>scroll</code> keeps the table, scrolls it sideways and pins its first
              data column together with the expander before it (an explicitly{" "}
              <code>frozen</code> column wins). Both use touch-sized
              controls, and the paginator switches to its compact mobile bar.
            </p>
            <p>
              Sorting, filtering and the column chooser open in a bottom sheet. In the stack
              layout the toolbar gets Sort (a column and direction) and Filter (the filterable
              columns, then one column's filter with Clear and Apply) next to Columns, and the
              <code>toolbar</code> slot (a global search field) takes the full line above them.
              In the scroll layout the header keeps sorting, and its filter menus open in the
              sheet.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-mobile__toolbar">
              <any-select-button
                ariaLabel="Mobile layout"
                allowEmpty={false}
                size="small"
                options={LAYOUT_OPTIONS}
                value={this.layout}
                onValueChange={(event) => {
                  if (event.detail.value === "stack" || event.detail.value === "scroll") {
                    this.layout = event.detail.value;
                  }
                }}
              ></any-select-button>
            </div>
            <div class="data-table-mobile__phone">
              <any-data-table
                deviceMode="mobile"
                mobileLayout={this.layout}
                columns={COLUMNS}
                value={ORDER_ROWS}
                dataKey="item"
                selectionMode="multiple"
                selection={this.selection}
                rowExpansion={this.expansion}
                globalFilter={this.search}
                showColumnChooser
                paginator
                rows={3}
                onRowSelectionChange={(event) => (this.selection = event.detail.selection)}
                onPageChange={(event) => (this.page = event.detail.page)}
                onSortChange={(event) => (this.sort = describeSort(event))}
              >
                <any-input-text
                  slot="toolbar"
                  placeholder="Search orders"
                  value={this.search}
                  inputStyle={{ width: "100%" }}
                  onValueChange={(event) => (this.search = event.detail || "")}
                ></any-input-text>
              </any-data-table>
            </div>
            <p class="any-data-table-demo-state">
              Layout: {this.layout}, {this.selection.length} selected, page {this.page}, sort:{" "}
              {this.sort}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
