import { Component, Host, Prop, State, h } from "@stencil/core";
import { EMPLOYEE_COLUMNS, EMPLOYEE_ROWS } from "../demo-data";

const initialFilters = () => ({
  joined: { value: [new Date(2019, 0, 1), new Date(2022, 11, 31)], matchMode: "between" },
  salary: { value: [70000, null], matchMode: "between" },
});

@Component({
  tag: "data-table-range-filters",
  shadow: false,
  scoped: true,
})
export class DataTableRangeFilters {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() filters: Record<string, any> = initialFilters();
  @State() count = 3;

  public code: any = {
    basic: `<any-data-table show-filter-chips></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="employees" show-filter-chips></any-data-table>
  <p id="range-state">Showing 3 of 6 employees</p>
</div>`,
    javascript: `const day = (date) =>
  date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const table = document.querySelector("#employees");
table.columns = [
  { field: "name", header: "Name", filter: true },
  {
    field: "department",
    header: "Department",
    filter: true,
    filterOptions: [
      { label: "Engineering", value: "Engineering" },
      { label: "Operations", value: "Operations" },
      { label: "Research", value: "Research" },
    ],
  },
  {
    field: "joined",
    header: "Joined",
    sortable: true,
    filter: true,
    // Date columns compare calendar days: Date is, is not, before, after, between.
    filterType: "date",
    filterMatchMode: "between",
    showFilterMenu: true,
    body: (row) => day(row.joined),
  },
  {
    field: "salary",
    header: "Salary",
    sortable: true,
    filter: true,
    filterType: "numeric",
    filterMatchMode: "between",
    align: "right",
    body: (row) => row.salary.toLocaleString(),
  },
];
table.value = [
  { name: "Ada Lovelace", department: "Engineering", joined: new Date(2018, 4, 14), salary: 82000 },
  { name: "Grace Hopper", department: "Operations", joined: new Date(2019, 8, 2), salary: 91000 },
  { name: "Linus Torvalds", department: "Engineering", joined: new Date(2020, 0, 20), salary: 76000 },
  { name: "Margaret Hamilton", department: "Research", joined: new Date(2021, 6, 5), salary: 99000 },
  { name: "Alan Turing", department: "Research", joined: new Date(2022, 2, 28), salary: 68000 },
  { name: "Katherine Johnson", department: "Operations", joined: new Date(2023, 10, 9), salary: 72000 },
];
// An open range: leave either end empty.
table.filters = {
  joined: { value: [new Date(2019, 0, 1), new Date(2022, 11, 31)], matchMode: "between" },
  salary: { value: [70000, null], matchMode: "between" },
};

const state = document.querySelector("#range-state");
table.addEventListener("filterChange", (event) => {
  state.textContent = \`Showing \${event.detail.filteredCount} of \${table.value.length} employees\`;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>filterType: "date"</code> filters a column by calendar day with{" "}
              <code>dateIs</code>, <code>dateIsNot</code>, <code>dateBefore</code>,{" "}
              <code>dateAfter</code> and <code>between</code>, picked from a calendar in the filter menu (a range
              calendar for <code>between</code>). Numeric <code>between</code> filters take a
              from/to pair, and either end can stay empty. <code>showFilterChips</code> lists the
              active filters above the table: remove one with its chip or all with "Clear all".
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              showFilterChips
              columns={EMPLOYEE_COLUMNS}
              value={EMPLOYEE_ROWS}
              filters={this.filters}
              onFilterChange={(event) => {
                this.filters = event.detail.filters;
                this.count = event.detail.filteredCount;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Showing {this.count} of {EMPLOYEE_ROWS.length} employees
            </p>
          </div>
          <app-code code={this.code} selector="data-table-range-filters"></app-code>
        </section>
      </Host>
    );
  }
}
