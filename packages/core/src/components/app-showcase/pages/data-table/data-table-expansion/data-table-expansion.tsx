import { Component, Host, Prop, State, h } from "@stencil/core";
import { PROJECT_COLUMNS, PROJECT_ROWS } from "../demo-data";

@Component({
  tag: "data-table-expansion",
  shadow: false,
  scoped: true,
})
export class DataTableExpansion {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() expanded: any[] = [PROJECT_ROWS[0]];

  private readonly columns = [{ expander: true, width: "3rem" }, ...PROJECT_COLUMNS];

  // The content renders inside the table's shadow root, so it is styled inline.
  private renderDetails = (row: any) => (
    <div style={{ display: "grid", gap: "0.35rem" }}>
      <strong>{row.tasks.length} open tasks</strong>
      <ul style={{ margin: "0", paddingLeft: "1.25rem" }}>
        {row.tasks.map((task: string) => (
          <li>{task}</li>
        ))}
      </ul>
    </div>
  );

  public code: any = {
    basic: `<any-data-table data-key="id"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="projects" data-key="id"></any-data-table>
  <p id="expanded-state">Expanded: Analytical Engine</p>
</div>`,
    javascript: `const table = document.querySelector("#projects");
const state = document.querySelector("#expanded-state");
const rows = [
  { id: 1, name: "Analytical Engine", lead: "Ada Lovelace", tasks: ["Card reader", "Mill design"] },
  { id: 2, name: "COBOL", lead: "Grace Hopper", tasks: ["Compiler", "Standard library"] },
  { id: 3, name: "Kernel", lead: "Linus Torvalds", tasks: ["Scheduler", "Drivers", "Release"] },
];

table.columns = [
  // The expander column renders the toggle; it needs no field.
  { expander: true, width: "3rem" },
  { field: "name", header: "Project" },
  { field: "lead", header: "Lead" },
];
table.value = rows;
table.expandedRows = [rows[0]];

// Content below an expanded row: text or a DOM node.
table.rowExpansion = (row) => {
  const list = document.createElement("ul");
  row.tasks.forEach((task) => {
    const item = document.createElement("li");
    item.textContent = task;
    list.append(item);
  });
  return list;
};

table.addEventListener("aOnRowToggle", (event) => {
  state.textContent =
    "Expanded: " + (event.detail.expandedRows.map((row) => row.name).join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A column with <code>expander: true</code> renders a toggle that shows the{" "}
              <code>rowExpansion</code> content below the row. <code>expandedRows</code> holds the
              expanded rows (matched by <code>dataKey</code>) and <code>aOnRowToggle</code> reports
              every change. On a focused row Arrow Right expands it, Arrow Left collapses it and
              Space or Enter toggles it.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={this.columns}
              value={PROJECT_ROWS}
              dataKey="id"
              expandedRows={this.expanded}
              rowExpansion={this.renderDetails}
              onAOnRowToggle={(event) => (this.expanded = event.detail.expandedRows)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Expanded: {this.expanded.map((row) => row.name).join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-expansion"></app-code>
        </section>
      </Host>
    );
  }
}
