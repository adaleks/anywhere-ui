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
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table></any-data-table>
</div>`,
    javascript: `const columns = [
  { field: "name", header: "Name" },
  { field: "role", header: "Role" },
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
