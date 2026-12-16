import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_ROWS } from "../demo-data";

const BASE_COLUMNS = [
  { field: "name", header: "Name", sortable: true, hideable: false },
  { field: "role", header: "Role", sortable: true },
  { field: "status", header: "Status", align: "right" as const },
];

const BORN_COLUMN = { field: "born", header: "Born", sortable: true, align: "right" as const };

const BORN: Record<string, number> = {
  "Ada Lovelace": 1815,
  "Grace Hopper": 1906,
  "Linus Torvalds": 1969,
  "Margaret Hamilton": 1936,
  "Alan Turing": 1912,
  "Katherine Johnson": 1918,
};

const ROWS = DEMO_ROWS.map((row) => ({ ...row, born: BORN[row.name] }));

@Component({
  tag: "data-table-columns",
  shadow: false,
  scoped: true,
})
export class DataTableColumns {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() columns: any[] = BASE_COLUMNS;
  @State() hiddenColumns: string[] = [];

  public code: any = {
    basic: `<any-data-table show-column-chooser></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="people" show-column-chooser>
    <!-- Extra toolbar content goes in the "toolbar" slot, next to the Columns button. -->
    <any-button slot="toolbar" id="toggle-born" label="Add Born column" style-class="any-button-secondary any-button-outlined"></any-button>
  </any-data-table>
  <p id="columns-state">Visible: Name, Role, Status — hidden: none</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
const base = [
  // hideable: false keeps a column out of the chooser.
  { field: "name", header: "Name", sortable: true, hideable: false },
  { field: "role", header: "Role", sortable: true },
  { field: "status", header: "Status", align: "right" },
];
const born = { field: "born", header: "Born", sortable: true, align: "right" };
table.columns = base;
table.value = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active", born: 1815 },
  { name: "Grace Hopper", role: "Admiral", status: "Active", born: 1906 },
  { name: "Linus Torvalds", role: "Engineer", status: "Away", born: 1969 },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active", born: 1936 },
  { name: "Alan Turing", role: "Scientist", status: "Away", born: 1912 },
  { name: "Katherine Johnson", role: "Scientist", status: "Active", born: 1918 },
];

// Columns are a plain array: replace it at runtime to add or remove columns.
const toggle = document.querySelector("#toggle-born");
toggle.addEventListener("aOnClick", () => {
  const hasBorn = table.columns.some((column) => column.field === "born");
  table.columns = hasBorn ? base : [...base, born];
  toggle.label = hasBorn ? "Add Born column" : "Remove Born column";
});

const state = document.querySelector("#columns-state");
table.addEventListener("columnVisibilityChange", (event) => {
  const { hiddenColumns } = event.detail;
  const visible = table.columns.filter((column) => !hiddenColumns.includes(column.field));
  state.textContent =
    "Visible: " + visible.map((column) => column.header).join(", ") +
    " — hidden: " + (hiddenColumns.join(", ") || "none");
});
// From code: table.setColumnVisible("status", false);`,
  };

  render() {
    const hasBorn = this.columns.some((column) => column.field === "born");
    const hidden = new Set(this.hiddenColumns);
    const visible = this.columns.filter((column) => !hidden.has(column.field));
    const hiddenHeaders = this.columns
      .filter((column) => hidden.has(column.field))
      .map((column) => column.header);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>columns</code> is a plain array, so columns can be added, removed or
              reordered at runtime. <code>showColumnChooser</code> adds a "Columns" button that
              shows and hides them, and the <code>toolbar</code> slot holds extra buttons; the state is the <code>hiddenColumns</code> prop and every
              change emits <code>columnVisibilityChange</code>. <code>hideable: false</code>{" "}
              keeps a column out of the chooser, and <code>setColumnVisible()</code> does the
              same from code.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={this.columns}
              value={ROWS}
              showColumnChooser
              hiddenColumns={this.hiddenColumns}
              onColumnVisibilityChange={(event) =>
                (this.hiddenColumns = event.detail.hiddenColumns)
              }
            >
              <any-button
                slot="toolbar"
                label={hasBorn ? "Remove Born column" : "Add Born column"}
                styleClass="any-button-secondary any-button-outlined"
                onAOnClick={() =>
                  (this.columns = hasBorn ? BASE_COLUMNS : [...BASE_COLUMNS, BORN_COLUMN])
                }
              ></any-button>
            </any-data-table>
            <p class="any-data-table-demo-state">
              Visible: {visible.map((column) => column.header).join(", ")} — hidden:{" "}
              {hiddenHeaders.join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-columns"></app-code>
        </section>
      </Host>
    );
  }
}
