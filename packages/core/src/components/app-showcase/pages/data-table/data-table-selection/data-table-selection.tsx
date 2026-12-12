import { Component, Host, Prop, State, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-selection",
  shadow: false,
  scoped: true,
})
export class DataTableSelection {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selection: any[] = [];

  public code: any = {
    basic: `<any-data-table
  [columns]="columns"
  [value]="rows"
  selectionMode="multiple"
  dataKey="name"
></any-data-table>`,
    html: `<any-data-table
  [columns]="columns"
  [value]="rows"
  selectionMode="multiple"
  dataKey="name"
  [(selection)]="selection"
></any-data-table>`,
    javascript: `const table = document.querySelector("any-data-table");
table.selectionMode = "multiple";
table.dataKey = "name";
table.addEventListener("rowSelectionChange", (event) => {
  console.log(event.detail.selection);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Enable single or multiple selection. Use <code>dataKey</code> so
              selected rows stay identified after sorting or filtering.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={DEMO_ROWS}
              selectionMode="multiple"
              dataKey="name"
              selection={this.selection}
              onRowSelectionChange={(event) =>
                (this.selection = event.detail.selection)
              }
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Selected: {this.selection.map((row) => row.name).join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-selection"></app-code>
        </section>
      </Host>
    );
  }
}
