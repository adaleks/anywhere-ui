import { Component, Host, Prop, State, h } from "@stencil/core";
import { TASK_COLUMNS, TASK_ROWS, describeSort } from "../demo-data";

@Component({
  tag: "data-table-multi-sort",
  shadow: false,
  scoped: true,
})
export class DataTableMultiSort {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() sort: { field: string; order: 1 | -1 }[] = [
    { field: "priority", order: 1 },
    { field: "due", order: 1 },
  ];

  public code: any = {
    basic: `<any-data-table sort-mode="multiple"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="tasks" sort-mode="multiple"></any-data-table>
  <p id="sort-state">Sorted by priority ↑, due ↑</p>
</div>`,
    javascript: `const rank = { High: 0, Medium: 1, Low: 2 };

const table = document.querySelector("#tasks");
table.columns = [
  { field: "task", header: "Task", sortable: true },
  { field: "owner", header: "Owner", sortable: true },
  {
    field: "priority",
    header: "Priority",
    sortable: true,
    // Sort by rank, not alphabetically: High, Medium, Low.
    sortCompare: (left, right) => rank[left] - rank[right],
  },
  { field: "due", header: "Due", sortable: true, align: "right" },
];
table.value = [
  { task: "Release notes", owner: "Ada", priority: "Medium", due: "2025-03-14" },
  { task: "Fix login bug", owner: "Grace", priority: "High", due: "2025-03-10" },
  { task: "Update icons", owner: "Linus", priority: "Low", due: "2025-03-21" },
  { task: "Security review", owner: "Ada", priority: "High", due: "2025-03-12" },
  { task: "Write tests", owner: "Margaret", priority: "Medium", due: "2025-03-10" },
  { task: "Polish docs", owner: "Alan", priority: "Low", due: "2025-03-12" },
  { task: "Ship hotfix", owner: "Grace", priority: "High", due: "2025-03-10" },
];
table.multiSortMeta = [
  { field: "priority", order: 1 },
  { field: "due", order: 1 },
];

const state = document.querySelector("#sort-state");
// Click sorts by one column; Ctrl/Cmd+click adds it, flips it, then removes it.
table.addEventListener("sortChange", (event) => {
  const sort = event.detail.multiSortMeta;
  state.textContent = sort.length
    ? "Sorted by " + sort.map((meta) => \`\${meta.field} \${meta.order === 1 ? "↑" : "↓"}\`).join(", ")
    : "Not sorted";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>sortMode="multiple"</code> sorts by several columns in the order of{" "}
              <code>multiSortMeta</code>. A click sorts by that column alone; Ctrl+click (Cmd on
              macOS) adds the column, a second one flips it and a third removes it. A badge shows
              each column's priority. <code>sortCompare</code> gives a column its own order, here
              High, Medium, Low instead of alphabetical.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              sortMode="multiple"
              columns={TASK_COLUMNS}
              value={TASK_ROWS}
              multiSortMeta={this.sort}
              onSortChange={(event) => (this.sort = event.detail.multiSortMeta)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              {this.sort.length ? `Sorted by ${describeSort(this.sort)}` : "Not sorted"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-multi-sort"></app-code>
        </section>
      </Host>
    );
  }
}
