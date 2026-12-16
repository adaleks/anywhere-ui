import { Component, Host, Prop, State, h } from "@stencil/core";
import { FILTER_COLUMNS, FILTER_ROWS, describeFilters } from "../demo-data";

const COLUMNS = FILTER_COLUMNS.map((column) =>
  column.field === "born"
    ? { ...column, filterMatchMode: "between" as const, showFilterMenu: true }
    : column
);

@Component({
  tag: "data-table-filter-operators",
  shadow: false,
  scoped: true,
})
export class DataTableFilterOperators {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() filters: Record<string, any> = {
    born: { value: [1900, 1950], matchMode: "between" },
  };
  @State() count = FILTER_ROWS.filter((row) => row.born >= 1900 && row.born <= 1950).length;

  public code: any = {
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="people"></any-data-table>
  <p id="filter-state">Showing 4 of 6 — born between 1900–1950</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
table.columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  {
    field: "role",
    header: "Role",
    filter: true,
    // Options switch the column to the "in" operator (pick one or more).
    filterOptions: [
      { label: "Engineer", value: "Engineer" },
      { label: "Admiral", value: "Admiral" },
      { label: "Scientist", value: "Scientist" },
    ],
  },
  {
    field: "born",
    header: "Born",
    sortable: true,
    filter: true,
    filterType: "numeric",
    filterMatchMode: "between",
    // The menu button changes the operator: equals, gt, gte, lt, lte, between.
    showFilterMenu: true,
    align: "right",
  },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", born: 1815 },
  { name: "Grace Hopper", role: "Admiral", born: 1906 },
  { name: "Linus Torvalds", role: "Engineer", born: 1969 },
  { name: "Margaret Hamilton", role: "Scientist", born: 1936 },
  { name: "Alan Turing", role: "Scientist", born: 1912 },
  { name: "Katherine Johnson", role: "Scientist", born: 1918 },
];
table.filters = { born: { value: [1900, 1950], matchMode: "between" } };

const state = document.querySelector("#filter-state");
table.addEventListener("filterChange", (event) => {
  const { filters, filteredCount } = event.detail;
  state.textContent = \`Showing \${filteredCount} of \${table.value.length} — \${JSON.stringify(filters)}\`;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Each filterable column has an operator: <code>contains</code>,{" "}
              <code>startsWith</code>, <code>endsWith</code> and <code>equals</code> for
              text, <code>equals</code>, <code>gt</code>, <code>gte</code>, <code>lt</code>,{" "}
              <code>lte</code> and <code>between</code> for <code>filterType: "numeric"</code>,
              and <code>in</code> when the column has <code>filterOptions</code>. The filter
              row edits the value; <code>showFilterMenu</code> adds a header menu to change
              the operator. The state lives in the <code>filters</code> prop and every change
              emits <code>filterChange</code>.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={COLUMNS}
              value={FILTER_ROWS}
              filters={this.filters}
              onFilterChange={(event) => {
                this.filters = event.detail.filters;
                this.count = event.detail.filteredCount;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Showing {this.count} of {FILTER_ROWS.length} — filters:{" "}
              {describeFilters(this.filters)}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-filter-operators"></app-code>
        </section>
      </Host>
    );
  }
}
