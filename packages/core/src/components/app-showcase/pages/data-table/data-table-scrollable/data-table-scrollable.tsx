import { Component, Host, Prop, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-scrollable",
  shadow: false,
  scoped: true,
})
export class DataTableScrollable {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-data-table
  [columns]="columns"
  [value]="rows"
  scrollable
  scroll-viewport-height="18rem"
></any-data-table>`,
    html: `<any-data-table
  [columns]="columns"
  [value]="rows"
  scrollable
  scroll-viewport-height="18rem"
></any-data-table>`,
    javascript: `const table = document.querySelector("any-data-table");
table.scrollable = true;
table.scrollViewportHeight = "18rem";`,
  };

  private rows = Array.from({ length: 4 }, (_, page) =>
    DEMO_ROWS.map((row, index) => ({
      ...row,
      name: `${row.name} ${page * DEMO_ROWS.length + index + 1}`,
    }))
  ).flat();

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Set a fixed scroll height to keep the header sticky while the body
              scrolls. The table only scrolls inside its own container.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={this.rows}
              scrollable
              scrollViewportHeight="18rem"
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-scrollable"></app-code>
        </section>
      </Host>
    );
  }
}
