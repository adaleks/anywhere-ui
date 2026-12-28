import { Component, Host, Prop, State, h } from "@stencil/core";
import { FILTER_COLUMNS, FILTER_ROWS, describeFilters, describeSort } from "../demo-data";

const STATE_KEY = "anywhere-ui-demo-people";

@Component({
  tag: "data-table-persist",
  shadow: false,
  scoped: true,
})
export class DataTablePersist {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() summary = "page 1 · sort none · filters none · hidden none";
  @State() restored = false;
  private table: HTMLAnyDataTableElement;

  public code: any = {
    basic: `<any-data-table state-key="people-table"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="people" state-key="people-table" state-storage="local"
    paginator rows="3" show-column-chooser resizable-columns reorderable-columns>
    <any-button slot="toolbar" id="forget" label="Forget saved state"
      style-class="any-button-secondary any-button-outlined"></any-button>
  </any-data-table>
  <p id="saved-state">Saved: page 1 · sort none · filters none</p>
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

const state = document.querySelector("#saved-state");
async function showState() {
  const { page, sortField, sortOrder, filters, hiddenColumns } = await table.getState();
  const sort = sortField ? \`\${sortField} \${sortOrder === 1 ? "↑" : "↓"}\` : "none";
  state.textContent = \`Saved: page \${page} · sort \${sort} · filters \${JSON.stringify(filters)} · hidden \${hiddenColumns.join(", ") || "none"}\`;
}

// Page, rows, sorting, filters, hidden columns, column widths and column order
// are saved on every change and restored when the page loads again.
[
  "aOnStateRestore",
  "sortChange",
  "filterChange",
  "pageChange",
  "columnVisibilityChange",
  "aOnColumnResize",
  "aOnColumnReorder",
].forEach(
  (name) => table.addEventListener(name, showState)
);
showState();

document.querySelector("#forget").addEventListener("aOnClick", async () => {
  await table.clearState();
  state.textContent = "Saved state removed: the next visit starts from the defaults.";
});`,
  };

  private async showState() {
    if (!this.table) return;
    const state = await this.table.getState();
    const sort = describeSort(state.sortField ? [{ field: state.sortField, order: state.sortOrder }] : []);
    const hidden = state.hiddenColumns.length ? state.hiddenColumns.join(", ") : "none";
    const order = state.columnOrder.length ? state.columnOrder.join(", ") : "default";
    const resized = Object.keys(state.columnWidths).length ? "resized" : "default widths";
    this.summary = `page ${state.page} · sort ${sort} · filters ${describeFilters(state.filters)} · hidden ${hidden} · order ${order} · ${resized}`;
  }

  private async forget() {
    await this.table?.clearState();
    this.restored = false;
    this.summary = "saved state removed: the next visit starts from the defaults";
  }

  render() {
    const update = () => {
      this.restored = false;
      this.showState();
    };
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>stateKey</code> saves the page, rows per page, sorting, filters, the global
              filter, hidden columns, column widths and column order in{" "}
              <code>localStorage</code> (or{" "}
              <code>sessionStorage</code> with <code>stateStorage="session"</code>) and restores
              them on load, emitting <code>aOnStateRestore</code>. Sort or filter the table, reload
              the page and it comes back the same way; resize or drag a column header too.{" "}
              <code>getState()</code> reads the state
              and <code>clearState()</code> forgets it.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              ref={(element) => (this.table = element)}
              stateKey={STATE_KEY}
              paginator
              rows={3}
              showColumnChooser
              resizableColumns
              reorderableColumns
              columns={FILTER_COLUMNS}
              value={FILTER_ROWS}
              onAOnStateRestore={async () => {
                await this.showState();
                this.restored = true;
              }}
              onSortChange={update}
              onFilterChange={update}
              onPageChange={update}
              onColumnVisibilityChange={update}
              onAOnColumnResize={update}
              onAOnColumnReorder={update}
            >
              <any-button
                slot="toolbar"
                label="Forget saved state"
                styleClass="any-button-secondary any-button-outlined"
                onAOnClick={() => this.forget()}
              ></any-button>
            </any-data-table>
            <p class="any-data-table-demo-state">
              {this.restored ? "Restored" : "Saved"}: {this.summary}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-persist"></app-code>
        </section>
      </Host>
    );
  }
}
