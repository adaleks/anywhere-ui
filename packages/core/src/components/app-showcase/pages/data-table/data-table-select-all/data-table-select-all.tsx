import { Component, Element, Host, Prop, State, h } from "@stencil/core";
import { DEMO_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-select-all",
  shadow: false,
  scoped: true,
})
export class DataTableSelectAll {
  @Element() el: HTMLElement;
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selection: any[] = [];
  @State() pageOnly = false;
  @State() lastEvent = "none";

  public code: any = {
    basic: `<any-data-table selection-mode="multiple" data-key="name" paginator rows="3"></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-select-all-toolbar">
    <any-checkbox id="page-only" binary label="Header checkbox: current page only"></any-checkbox>
    <div class="data-table-select-all-actions">
      <any-button id="select-all" label="Select all"></any-button>
      <any-button id="clear" label="Clear selection" style-class="any-button-secondary any-button-outlined"></any-button>
    </div>
  </div>
  <any-data-table
    selection-mode="multiple"
    data-key="name"
    paginator
    rows="3"
  ></any-data-table>
  <p id="selection-state">Selected (0): none</p>
</div>`,
    javascript: `const table = document.querySelector("any-data-table");
table.columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "role", header: "Role", sortable: true, filter: true },
  { field: "status", header: "Status", align: "right" },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
  { name: "Alan Turing", role: "Scientist", status: "Away" },
  { name: "Katherine Johnson", role: "Scientist", status: "Active" },
];

const state = document.querySelector("#selection-state");
table.addEventListener("rowSelectionChange", (event) => {
  const { selection, type, selected } = event.detail;
  state.textContent =
    \`Selected (\${selection.length}): \${selection.map((row) => row.name).join(", ") || "none"}\` +
    \` — last: \${type}\${type === "row" ? "" : selected ? " (select)" : " (unselect)"}\`;
});

// The scope only changes what the header checkbox and selectAll() act on:
// "filtered" (default) is every row matching the filters, on all pages.
const selectAllButton = document.querySelector("#select-all");
document.querySelector("#page-only").addEventListener("valueChange", (event) => {
  table.selectAllScope = event.detail.checked ? "page" : "filtered";
  selectAllButton.label = event.detail.checked ? "Select page" : "Select all";
});

selectAllButton.addEventListener("aOnClick", () => table.selectAll());
document.querySelector("#clear").addEventListener("aOnClick", () => table.clearSelection());
table.addEventListener("aOnSelectionClear", (event) => {
  console.log("cleared", event.detail.previous.length, "rows");
});`,
  };

  private get table(): any {
    return this.el.querySelector("any-data-table");
  }

  render() {
    const names = this.selection.map((row) => row.name).join(", ") || "none";
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In <code>multiple</code> mode the header checkbox selects every row that matches
              the current filters, across all pages, and shows a mixed state when only some of
              them are selected. Set <code>selectAllScope</code> to <code>page</code> to limit it
              to the visible page. <code>selectAll()</code> and <code>clearSelection()</code> do
              the same from code; <code>rowSelectionChange</code> reports the <code>type</code>{" "}
              of change and the original DOM event.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-select-all-toolbar">
              <any-checkbox
                binary
                label="Header checkbox: current page only"
                checked={this.pageOnly}
                onValueChange={(event) => (this.pageOnly = event.detail.checked)}
              ></any-checkbox>
              <div class="data-table-select-all-actions">
                <any-button
                  label={this.pageOnly ? "Select page" : "Select all"}
                  onAOnClick={() => this.table?.selectAll()}
                ></any-button>
                <any-button
                  label="Clear selection"
                  styleClass="any-button-secondary any-button-outlined"
                  disabled={!this.selection.length}
                  onAOnClick={() => this.table?.clearSelection()}
                ></any-button>
              </div>
            </div>
            <any-data-table
              columns={DEMO_COLUMNS}
              value={DEMO_ROWS}
              selectionMode="multiple"
              dataKey="name"
              paginator
              rows={3}
              selectAllScope={this.pageOnly ? "page" : "filtered"}
              selection={this.selection}
              onRowSelectionChange={(event) => {
                const { selection, type, selected } = event.detail;
                this.selection = selection;
                this.lastEvent =
                  type === "row" ? "row" : `${type} (${selected ? "select" : "unselect"})`;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Selected ({this.selection.length}): {names} — last: {this.lastEvent}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-select-all"></app-code>
        </section>
      </Host>
    );
  }
}
