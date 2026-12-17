import { Component, Host, Prop, State, h } from "@stencil/core";
import { SALES_COLUMNS, SALES_ROWS } from "../demo-data";

@Component({
  tag: "data-table-cell-selection",
  shadow: false,
  scoped: true,
})
export class DataTableCellSelection {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() cells: { row: any; field: string }[] = [];

  private get summary(): string {
    const values = this.cells
      .map((cell) => cell.row[cell.field])
      .filter((value) => typeof value === "number");
    if (!this.cells.length) return "No cells selected";
    const sum = values.reduce((total, value) => total + value, 0);
    return `${this.cells.length} ${this.cells.length === 1 ? "cell" : "cells"} selected · sum ${sum}`;
  }

  public code: any = {
    basic: `<any-data-table selection-mode="cell"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="sales" selection-mode="cell"></any-data-table>
  <p id="cell-state">No cells selected</p>
</div>`,
    javascript: `const table = document.querySelector("#sales");
const state = document.querySelector("#cell-state");

table.columns = [
  { field: "region", header: "Region" },
  { field: "jan", header: "Jan", align: "right" },
  { field: "feb", header: "Feb", align: "right" },
  { field: "mar", header: "Mar", align: "right" },
  { field: "apr", header: "Apr", align: "right" },
];
table.value = [
  { region: "North", jan: 120, feb: 135, mar: 150, apr: 142 },
  { region: "South", jan: 98, feb: 104, mar: 117, apr: 125 },
  { region: "East", jan: 143, feb: 139, mar: 158, apr: 166 },
  { region: "West", jan: 87, feb: 92, mar: 101, apr: 99 },
];

// Click selects a cell, Ctrl/Cmd+click toggles one, Shift+click or
// Shift+arrow selects a block. Arrow keys move between cells.
table.addEventListener("cellSelectionChange", (event) => {
  const cells = event.detail.selection;
  const sum = cells
    .map((cell) => cell.row[cell.field])
    .filter((value) => typeof value === "number")
    .reduce((total, value) => total + value, 0);
  state.textContent = cells.length + " cells selected · sum " + sum;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>selectionMode="cell"</code> selects cells instead of rows: the selection holds{" "}
              <code>{"{ row, field }"}</code> pairs and <code>cellSelectionChange</code> reports
              them. A click selects one cell, Ctrl+click (Cmd on macOS) toggles a cell and
              Shift+click selects the block from the last selected cell. The keyboard moves cell by
              cell with the arrow keys, Home/End and Ctrl+Home/End; Shift+arrow grows the block and
              Space or Enter selects the focused cell.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SALES_COLUMNS}
              value={SALES_ROWS}
              selectionMode="cell"
              selection={this.cells}
              onCellSelectionChange={(event) => (this.cells = event.detail.selection)}
            ></any-data-table>
            <p class="any-data-table-demo-state">{this.summary}</p>
          </div>
          <app-code code={this.code} selector="data-table-cell-selection"></app-code>
        </section>
      </Host>
    );
  }
}
