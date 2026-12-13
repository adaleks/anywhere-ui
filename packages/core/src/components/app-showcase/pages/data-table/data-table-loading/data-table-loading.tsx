import { Component, Host, Prop, State, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-loading",
  shadow: false,
  scoped: true,
})
export class DataTableLoading {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() loading = false;
  @State() empty = false;

  public code: any = {
    basic: `<any-data-table loading></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table loading></any-data-table>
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
table.loading = true;
table.emptyMessage = "No engineers match this view.";
setTimeout(() => (table.loading = false), 1500);`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Loading and empty states keep the table dimensions stable while
              data is fetched or a filter returns no results.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="any-data-table-demo-actions">
              <any-button
                label={this.loading ? "Stop loading" : "Load"}
                onClick={() => (this.loading = !this.loading)}
              ></any-button>
              <any-button
                label={this.empty ? "Restore rows" : "Show empty"}
                onClick={() => (this.empty = !this.empty)}
              ></any-button>
            </div>
            {this.loading && (
              <div class="flex flex-column gap-2 mb-3">
                <any-skeleton height="1rem" width="70%"></any-skeleton>
                <any-skeleton height="1rem" width="85%"></any-skeleton>
                <any-skeleton height="1rem" width="60%"></any-skeleton>
              </div>
            )}
            <any-data-table
              columns={SIMPLE_COLUMNS}
              value={this.empty ? [] : DEMO_ROWS}
              loading={this.loading}
              emptyMessage="No engineers match this view."
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-loading"></app-code>
        </section>
      </Host>
    );
  }
}
