import { Component, Element, Host, Prop, State, h } from "@stencil/core";
import { FILTER_COLUMNS, FILTER_ROWS, describeFilters } from "../demo-data";

@Component({
  tag: "data-table-filter-menu",
  shadow: false,
  scoped: true,
})
export class DataTableFilterMenu {
  @Element() el: HTMLElement;
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() filters: Record<string, any> = {};
  @State() count = FILTER_ROWS.length;

  public code: any = {
    basic: `<any-data-table filter-display="menu"></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-filter-toolbar">
    <any-button id="born-1900" label="Born 1900 or later" style-class="any-button-secondary any-button-outlined"></any-button>
    <any-button id="clear-filters" label="Clear filters" style-class="any-button-secondary any-button-outlined"></any-button>
  </div>
  <any-data-table id="people" filter-display="menu" paginator rows="4"></any-data-table>
  <p id="filter-state">Showing 6 of 6 — filters: none</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
table.columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  {
    field: "role",
    header: "Role",
    filter: true,
    filterOptions: [
      { label: "Engineer", value: "Engineer" },
      { label: "Admiral", value: "Admiral" },
      { label: "Scientist", value: "Scientist" },
    ],
  },
  { field: "born", header: "Born", sortable: true, filter: true, filterType: "numeric", align: "right" },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", born: 1815 },
  { name: "Grace Hopper", role: "Admiral", born: 1906 },
  { name: "Linus Torvalds", role: "Engineer", born: 1969 },
  { name: "Margaret Hamilton", role: "Scientist", born: 1936 },
  { name: "Alan Turing", role: "Scientist", born: 1912 },
  { name: "Katherine Johnson", role: "Scientist", born: 1918 },
];

const state = document.querySelector("#filter-state");
table.addEventListener("filterChange", (event) => {
  const { filters, filteredCount } = event.detail;
  const active = Object.entries(filters).map(([field, f]) => \`\${field} \${f.matchMode} \${f.value}\`);
  state.textContent = \`Showing \${filteredCount} of \${table.value.length} — filters: \${active.join("; ") || "none"}\`;
});

// Filters can also be set from code.
document.querySelector("#born-1900").addEventListener("aOnClick", () => table.setFilter("born", 1900, "gte"));
document.querySelector("#clear-filters").addEventListener("aOnClick", () => table.clearFilters());`,
  };

  private get table(): any {
    return this.el.querySelector("any-data-table");
  }

  render() {
    const active = describeFilters(this.filters);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              With <code>filterDisplay="menu"</code> each filterable column gets a filter
              button in its header instead of the filter row. The menu picks the operator and
              value; <code>Apply</code> (or Enter) commits it, <code>Clear</code> removes it,
              and Escape or a click outside closes the menu. An active filter highlights its
              button. <code>setFilter()</code> and <code>clearFilters()</code> do the same from
              code.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-filter-toolbar">
              <any-button
                label="Born 1900 or later"
                styleClass="any-button-secondary any-button-outlined"
                onAOnClick={() => this.table?.setFilter("born", 1900, "gte")}
              ></any-button>
              <any-button
                label="Clear filters"
                styleClass="any-button-secondary any-button-outlined"
                disabled={active === "none"}
                onAOnClick={() => this.table?.clearFilters()}
              ></any-button>
            </div>
            <any-data-table
              columns={FILTER_COLUMNS}
              value={FILTER_ROWS}
              filterDisplay="menu"
              paginator
              rows={4}
              filters={this.filters}
              onFilterChange={(event) => {
                this.filters = event.detail.filters;
                this.count = event.detail.filteredCount;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Showing {this.count} of {FILTER_ROWS.length} — filters: {active}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-filter-menu"></app-code>
        </section>
      </Host>
    );
  }
}
