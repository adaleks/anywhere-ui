import { Component, Host, Prop, State, h } from "@stencil/core";
import { PINNED_COLUMNS, REVENUE_ROWS } from "../demo-data";

@Component({
  tag: "data-table-frozen",
  shadow: false,
  scoped: true,
})
export class DataTableFrozen {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selection: any[] = [];

  public code: any = {
    basic: `<any-data-table selection-mode="multiple" data-key="region"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="revenue" selection-mode="multiple" data-key="region"></any-data-table>
  <p id="pinned-state">Selected: none</p>
</div>`,
    javascript: `const table = document.querySelector("#revenue");
table.columns = [
  // Region stays at the left edge, Total at the right edge.
  { field: "region", header: "Region", frozen: true, minWidth: 120 },
  { field: "manager", header: "Manager", minWidth: 190 },
  { field: "q1", header: "Q1 revenue", align: "right", minWidth: 140 },
  { field: "q2", header: "Q2 revenue", align: "right", minWidth: 140 },
  { field: "q3", header: "Q3 revenue", align: "right", minWidth: 140 },
  { field: "q4", header: "Q4 revenue", align: "right", minWidth: 140 },
  { field: "total", header: "Total", align: "right", frozen: "end", minWidth: 110 },
];
table.value = [
  { region: "North", manager: "Ada Lovelace", q1: 120, q2: 135, q3: 150, q4: 142, total: 547 },
  { region: "South", manager: "Grace Hopper", q1: 98, q2: 104, q3: 117, q4: 125, total: 444 },
  { region: "East", manager: "Linus Torvalds", q1: 143, q2: 139, q3: 158, q4: 166, total: 606 },
];

const state = document.querySelector("#pinned-state");
table.addEventListener("rowSelectionChange", (event) => {
  state.textContent =
    "Selected: " + (event.detail.selection.map((row) => row.region).join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>frozen: true</code> (or <code>"start"</code>) pins a column to the left edge
              and <code>frozen: "end"</code> to the right edge, so they stay in view while the
              other columns scroll horizontally. Pinned columns move to their edge, the selection
              column stays pinned with them and a shadow marks where the scrolling part starts.{" "}
              <code>minWidth</code> keeps the quarter columns readable, so the table scrolls
              instead of squeezing them.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={PINNED_COLUMNS}
              value={REVENUE_ROWS}
              selectionMode="multiple"
              dataKey="region"
              selection={this.selection}
              onRowSelectionChange={(event) => (this.selection = event.detail.selection)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Selected: {this.selection.map((row) => row.region).join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-frozen"></app-code>
        </section>
      </Host>
    );
  }
}
