import { Component, Host, Prop, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-basic",
  shadow: false,
  scoped: true,
})
export class DataTableBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-data-table [columns]="columns" [value]="rows"></any-data-table>`,
    html: `<any-data-table
  [columns]="columns"
  [value]="rows"
></any-data-table>`,
    javascript: `const table = document.querySelector("any-data-table");
table.columns = [
  { field: "name", header: "Name", sortable: true },
  { field: "role", header: "Role" },
];
table.value = rows;`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The table renders typed columns and rows, with horizontal scrolling
              when the columns do not fit the viewport.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={DEMO_ROWS}
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-basic"></app-code>
        </section>
      </Host>
    );
  }
}
