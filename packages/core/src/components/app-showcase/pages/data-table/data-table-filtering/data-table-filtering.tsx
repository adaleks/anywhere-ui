import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-filtering",
  shadow: false,
  scoped: true,
})
export class DataTableFiltering {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() filter = "";

  public code: any = {
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table></any-data-table>
</div>`,
    javascript: `const columns = [
  { field: "name", header: "Name", filter: true },
  { field: "role", header: "Role", filter: true },
  { field: "status", header: "Status" },
];
const rows = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
];

const table = document.querySelector("any-data-table");
table.columns = columns;
table.value = rows;
table.globalFilter = "engineer";

// The header filter inputs update their columns automatically.`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Filter across all columns with a global query, or use the filter
              input in a sortable column header. Filtering resets to page one.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-input-text
              class="any-data-table-demo-filter"
              value={this.filter}
              inputStyle={{ width: "100%" }}
              placeholder="Filter all columns…"
              onValueChange={(event) => (this.filter = event.detail || "")}
            ></any-input-text>
            <any-data-table
              columns={DEMO_COLUMNS}
              value={DEMO_ROWS}
              globalFilter={this.filter}
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-filtering"></app-code>
        </section>
      </Host>
    );
  }
}
