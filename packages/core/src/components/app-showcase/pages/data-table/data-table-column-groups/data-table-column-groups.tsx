import { Component, Host, Prop, State, h } from "@stencil/core";
import { GROUPED_COLUMNS, REVENUE_ROWS } from "../demo-data";

@Component({
  tag: "data-table-column-groups",
  shadow: false,
  scoped: true,
})
export class DataTableColumnGroups {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() hidden: string[] = [];

  public code: any = {
    basic: `<any-data-table show-column-chooser></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="revenue" show-column-chooser></any-data-table>
  <p id="group-state">Hidden: none</p>
</div>`,
    javascript: `const table = document.querySelector("#revenue");
table.columns = [
  { field: "region", header: "Region" },
  { field: "manager", header: "Manager" },
  // Columns with the same group path share the header cells above them.
  { field: "q1", header: "Q1", align: "right", group: ["Revenue", "First half"] },
  { field: "q2", header: "Q2", align: "right", group: ["Revenue", "First half"] },
  { field: "q3", header: "Q3", align: "right", group: ["Revenue", "Second half"] },
  { field: "q4", header: "Q4", align: "right", group: ["Revenue", "Second half"] },
  { field: "total", header: "Total", align: "right" },
];
table.value = [
  { region: "North", manager: "Ada Lovelace", q1: 120, q2: 135, q3: 150, q4: 142, total: 547 },
  { region: "South", manager: "Grace Hopper", q1: 98, q2: 104, q3: 117, q4: 125, total: 444 },
  { region: "East", manager: "Linus Torvalds", q1: 143, q2: 139, q3: 158, q4: 166, total: 606 },
];

// Hiding a column narrows its group headers.
const state = document.querySelector("#group-state");
table.addEventListener("columnVisibilityChange", (event) => {
  state.textContent = "Hidden: " + (event.detail.hiddenColumns.join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A column's <code>group</code> puts a header cell above it; consecutive columns with
              the same group share that cell (<code>colspan</code>), and an array nests groups,
              outermost first. Columns without a group span the header rows (
              <code>rowspan</code>). The groups follow the visible columns, so hiding a column from
              the chooser narrows its group, and group cells are <code>colgroup</code> headers for
              screen readers.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={GROUPED_COLUMNS}
              value={REVENUE_ROWS}
              showColumnChooser
              hiddenColumns={this.hidden}
              onColumnVisibilityChange={(event) => (this.hidden = event.detail.hiddenColumns)}
            ></any-data-table>
            <p class="any-data-table-demo-state">Hidden: {this.hidden.join(", ") || "none"}</p>
          </div>
          <app-code code={this.code} selector="data-table-column-groups"></app-code>
        </section>
      </Host>
    );
  }
}
