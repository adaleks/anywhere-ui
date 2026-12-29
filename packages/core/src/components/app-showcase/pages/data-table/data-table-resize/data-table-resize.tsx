import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_ROWS, RESIZE_COLUMNS } from "../demo-data";

type ResizeMode = "fit" | "expand";

const MODE_OPTIONS = [
  { label: "Fit", value: "fit" },
  { label: "Expand", value: "expand" },
];

@Component({
  tag: "data-table-resize",
  shadow: false,
  scoped: true,
})
export class DataTableResize {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() mode: ResizeMode = "fit";
  @State() widths: Record<string, number> = {};

  public code: any = {
    basic: `<any-data-table resizable-columns></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-select-all-toolbar">
    <any-select-button id="resize-mode" aria-label="Resize mode" allow-empty="false" size="small"></any-select-button>
  </div>
  <any-data-table id="people" resizable-columns column-resize-mode="fit"></any-data-table>
  <p id="width-state">Default widths</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
table.columns = [
  { field: "name", header: "Name", minWidth: 140 },
  // Role stays between 100 and 260 pixels.
  { field: "role", header: "Role", minWidth: 100, maxWidth: 260 },
  { field: "status", header: "Status", minWidth: 90 },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
];

// fit: a column grows by shrinking its neighbour; expand: the table grows.
const mode = document.querySelector("#resize-mode");
mode.options = [
  { label: "Fit", value: "fit" },
  { label: "Expand", value: "expand" },
];
mode.value = "fit";
mode.addEventListener("valueChange", (event) => {
  table.columnResizeMode = event.detail.value;
  table.columnWidths = {};
});

// Drag a resizer, or focus it and press Arrow Left/Right (Shift for bigger steps).
const state = document.querySelector("#width-state");
table.addEventListener("aOnColumnResize", (event) => {
  state.textContent = Object.entries(event.detail.columnWidths)
    .map(([key, width]) => key + " " + width + "px")
    .join(" · ");
});`,
  };

  render() {
    const entries = Object.entries(this.widths);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>resizableColumns</code> adds a resizer to the end of each header. Drag it, or
              focus it and press Arrow Left/Right (Shift for bigger steps, Home for the minimum).{" "}
              <code>columnResizeMode="fit"</code> keeps the table width, so the neighbouring column
              gives or takes the space; <code>expand</code> changes only that column and the table
              scrolls when it gets wider. <code>minWidth</code> and <code>maxWidth</code> limit a
              column, the widths are kept in <code>columnWidths</code> and{" "}
              <code>aOnColumnResize</code> reports each change.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-select-all-toolbar">
              <any-select-button
                ariaLabel="Resize mode"
                allowEmpty={false}
                size="small"
                options={MODE_OPTIONS}
                value={this.mode}
                onValueChange={(event) => {
                  const value = event.detail.value;
                  if (value !== "fit" && value !== "expand") return;
                  this.mode = value;
                  this.widths = {};
                }}
              ></any-select-button>
            </div>
            <any-data-table
              columns={RESIZE_COLUMNS}
              value={DEMO_ROWS}
              resizableColumns
              columnResizeMode={this.mode}
              columnWidths={this.widths}
              onAOnColumnResize={(event) => (this.widths = event.detail.columnWidths)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              {this.mode === "fit" ? "Fit" : "Expand"}:{" "}
              {entries.length
                ? entries.map(([key, width]) => `${key} ${width}px`).join(" · ")
                : "default widths"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-resize"></app-code>
        </section>
      </Host>
    );
  }
}
