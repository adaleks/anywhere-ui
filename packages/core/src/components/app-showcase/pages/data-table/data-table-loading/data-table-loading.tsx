import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_COLUMNS, DEMO_ROWS } from "../demo-data";

type DemoState = "loaded" | "loading" | "empty";

@Component({
  tag: "data-table-loading",
  shadow: false,
  scoped: true,
})
export class DataTableLoading {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() state: DemoState = "loaded";
  @State() filteredCount = DEMO_ROWS.length;
  private timer: ReturnType<typeof setTimeout>;

  public code: any = {
    basic: `<any-data-table loading loading-rows="4"></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-filter-toolbar">
    <any-button id="reload" label="Reload" icon="fa-solid:sync-alt"></any-button>
    <any-button id="clear" label="Clear data" style-class="any-button-secondary any-button-outlined"></any-button>
  </div>
  <any-data-table id="people" loading-rows="4" empty-filter-message="No people match these filters.">
    <div slot="empty" class="data-table-empty-demo">
      <strong>No people yet</strong>
      <span>Reload to fetch the directory again.</span>
    </div>
  </any-data-table>
  <p id="loading-state">State: loaded, 6 rows</p>
</div>`,
    javascript: `const rows = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
  { name: "Alan Turing", role: "Scientist", status: "Away" },
  { name: "Katherine Johnson", role: "Scientist", status: "Active" },
];
const table = document.querySelector("#people");
const state = document.querySelector("#loading-state");
table.columns = [
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "role", header: "Role", sortable: true, filter: true },
  { field: "status", header: "Status", align: "right" },
];
table.value = rows;

// While loading, Skeleton rows keep the table size and the table is aria-busy.
document.querySelector("#reload").addEventListener("aOnClick", () => {
  table.loading = true;
  state.textContent = "State: loading";
  setTimeout(() => {
    table.value = rows;
    table.loading = false;
    state.textContent = "State: loaded, 6 rows";
  }, 1500);
});

// No rows at all: the "empty" slot replaces the default icon and emptyMessage.
document.querySelector("#clear").addEventListener("aOnClick", () => {
  table.value = [];
  state.textContent = "State: empty";
});

// Rows that do not match the filters show emptyFilterMessage and a "Clear filters" button.
table.addEventListener("filterChange", (event) => {
  state.textContent = \`State: loaded, \${event.detail.filteredCount} of 6 rows match\`;
});`,
  };

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  private reload = () => {
    clearTimeout(this.timer);
    this.state = "loading";
    this.timer = setTimeout(() => (this.state = "loaded"), 1500);
  };

  private describe(): string {
    if (this.state === "loading") return "State: loading";
    if (this.state === "empty") return "State: empty";
    return this.filteredCount === DEMO_ROWS.length
      ? `State: loaded, ${DEMO_ROWS.length} rows`
      : `State: loaded, ${this.filteredCount} of ${DEMO_ROWS.length} rows match`;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              While <code>loading</code> is set, Skeleton rows (<code>loadingRows</code>, by
              default the page size) replace the body, so the table keeps its size, and the
              table is marked <code>aria-busy</code>. Without rows, the table shows an icon and{" "}
              <code>emptyMessage</code>, or the <code>empty</code> slot. When filters hide every
              row, <code>emptyFilterMessage</code> is shown with a "Clear filters" button; try
              filtering by "zzz".
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-filter-toolbar">
              <any-button
                label="Reload"
                icon="fa-solid:sync-alt"
                disabled={this.state === "loading"}
                onAOnClick={this.reload}
              ></any-button>
              <any-button
                label="Clear data"
                styleClass="any-button-secondary any-button-outlined"
                disabled={this.state !== "loaded"}
                onAOnClick={() => (this.state = "empty")}
              ></any-button>
            </div>
            <any-data-table
              columns={DEMO_COLUMNS}
              value={this.state === "empty" ? [] : DEMO_ROWS}
              loading={this.state === "loading"}
              loadingRows={4}
              emptyFilterMessage="No people match these filters."
              onFilterChange={(event) => (this.filteredCount = event.detail.filteredCount)}
            >
              <div slot="empty" class="data-table-empty-demo">
                <strong>No people yet</strong>
                <span>Reload to fetch the directory again.</span>
              </div>
            </any-data-table>
            <p class="any-data-table-demo-state">{this.describe()}</p>
          </div>
          <app-code code={this.code} selector="data-table-loading"></app-code>
        </section>
      </Host>
    );
  }
}
