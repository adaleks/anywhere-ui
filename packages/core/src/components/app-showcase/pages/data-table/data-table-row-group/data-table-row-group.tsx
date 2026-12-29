import { Component, Host, Prop, State, h } from "@stencil/core";
import { STAFF_COLUMNS, STAFF_ROWS } from "../demo-data";

@Component({
  tag: "data-table-row-group",
  shadow: false,
  scoped: true,
})
export class DataTableRowGroup {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() expandedGroups: string[] = ["Engineering", "Research"];

  private readonly groupFooter = (_team: string, rows: any[]) =>
    `Total salary ${rows.reduce((total, row) => total + row.salary, 0).toLocaleString()}`;

  public code: any = {
    basic: `<any-data-table group-rows-by="team" expandable-row-groups></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="staff" group-rows-by="team" expandable-row-groups></any-data-table>
  <p id="group-state">Expanded: Engineering, Research</p>
</div>`,
    javascript: `const table = document.querySelector("#staff");
const state = document.querySelector("#group-state");

table.columns = [
  { field: "name", header: "Name" },
  { field: "role", header: "Role" },
  { field: "salary", header: "Salary", align: "right" },
];
table.value = [
  { name: "Ada Lovelace", team: "Engineering", role: "Lead", salary: 128000 },
  { name: "Linus Torvalds", team: "Engineering", role: "Developer", salary: 112000 },
  { name: "Grace Hopper", team: "Operations", role: "Lead", salary: 121000 },
  { name: "Katherine Johnson", team: "Operations", role: "Analyst", salary: 94000 },
  { name: "Margaret Hamilton", team: "Research", role: "Lead", salary: 131000 },
];
table.expandedRowGroups = ["Engineering", "Research"];
// A row after each group: here the group's total salary.
table.groupFooter = (team, rows) =>
  "Total salary " + rows.reduce((total, row) => total + row.salary, 0).toLocaleString();

table.addEventListener("aOnRowGroupToggle", (event) => {
  state.textContent = "Expanded: " + (event.detail.expandedRowGroups.join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>groupRowsBy</code> sorts the rows by a field and starts each group with a header
              row that shows the value and the row count; <code>groupHeader</code> replaces that
              content and <code>groupFooter</code> adds a row after each group, for example a
              subtotal. With <code>expandableRowGroups</code> the headers collapse and expand their
              rows; <code>expandedRowGroups</code> holds the open groups and{" "}
              <code>aOnRowGroupToggle</code> reports changes.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={STAFF_COLUMNS}
              value={STAFF_ROWS}
              groupRowsBy="team"
              expandableRowGroups
              expandedRowGroups={this.expandedGroups}
              groupFooter={this.groupFooter}
              onAOnRowGroupToggle={(event) => (this.expandedGroups = event.detail.expandedRowGroups)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Expanded: {this.expandedGroups.join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-row-group"></app-code>
        </section>
      </Host>
    );
  }
}
