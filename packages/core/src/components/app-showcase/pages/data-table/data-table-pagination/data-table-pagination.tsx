import { Component, Host, Prop, State, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-pagination",
  shadow: false,
  scoped: true,
})
export class DataTablePagination {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() page = 1;
  @State() rows = 2;

  public code: any = {
    basic: `<any-data-table paginator rows="2"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table paginator rows="2"></any-data-table>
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
table.value = rows;
table.paginator = true;
table.rows = 2;
table.page = 1;

table.addEventListener("pageChange", (event) => {
  console.log("page", event.detail.page, "rows", event.detail.rows);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Pagination is delegated to the shared Paginator, so page links,
              rows per page and the page report behave consistently with tables
              and lists.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={DEMO_ROWS}
              paginator
              rows={this.rows}
              page={this.page}
              showCurrentPageReport
              onPageChange={(event) => {
                this.page = event.detail.page;
                this.rows = event.detail.rows;
              }}
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-pagination"></app-code>
        </section>
      </Host>
    );
  }
}
