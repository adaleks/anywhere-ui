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
    basic: `<any-data-table [columns]="columns" [value]="rows" globalFilter="engineer"></any-data-table>`,
    html: `<any-data-table
  [columns]="columns"
  [value]="rows"
  [globalFilter]="filter"
></any-data-table>`,
    javascript: `const table = document.querySelector("any-data-table");
table.globalFilter = "engineer";
// Each column can also be filtered from its header input.`,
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
