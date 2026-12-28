import { Component, Element, Host, Prop, State, h } from "@stencil/core";
import { PROJECT_COLUMNS, PROJECT_ROWS } from "../demo-data";

@Component({
  tag: "data-table-row-events",
  shadow: false,
  scoped: true,
})
export class DataTableRowEvents {
  @Element() element: HTMLElement;
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() lastEvent = "Click, double-click or right-click a row";
  @State() menuRow: any = null;

  private menu: HTMLAnyContextmenuElement;
  /** Rows render in the table's shadow root: rowClass classes are styled here. */
  private readonly rowStyles = [".project-paused { opacity: 0.55; }"];

  private readonly items = [
    { label: "Open", icon: "fa-solid:folder-open", command: () => this.report("Open") },
    { label: "Duplicate", icon: "fa-solid:copy", command: () => this.report("Duplicate") },
    { separator: true },
    { label: "Archive", icon: "fa-solid:box-archive", command: () => this.report("Archive") },
  ];

  private report(action: string) {
    this.lastEvent = `${action}: ${this.menuRow?.name}`;
  }

  public code: any = {
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="projects"></any-data-table>
  <any-contextmenu id="project-menu"></any-contextmenu>
  <p id="row-event">Click, double-click or right-click a row</p>
</div>`,
    javascript: `const table = document.querySelector("#projects");
const menu = document.querySelector("#project-menu");
const output = document.querySelector("#row-event");

table.columns = [
  { field: "name", header: "Project" },
  { field: "lead", header: "Lead" },
  { field: "status", header: "Status" },
  { field: "budget", header: "Budget", align: "right" },
];
table.value = [
  { id: 1, name: "Analytical Engine", lead: "Ada Lovelace", status: "Active", budget: 120000 },
  { id: 2, name: "COBOL", lead: "Grace Hopper", status: "Active", budget: 98000 },
  { id: 3, name: "Kernel", lead: "Linus Torvalds", status: "Paused", budget: 45000 },
  { id: 4, name: "Apollo Guidance", lead: "Margaret Hamilton", status: "Active", budget: 210000 },
];
table.dataKey = "id";
// Rows live in the table's shadow root: style rowClass classes with externalStyles.
table.externalStyles = [".project-paused { opacity: 0.55; }"];
table.rowClass = (row) => (row.status === "Paused" ? "project-paused" : "");
table.rowStyle = (row) => (row.budget > 150000 ? { fontWeight: "600" } : {});

table.addEventListener("aOnRowClick", (event) => {
  output.textContent = "Clicked " + event.detail.row.name;
});
table.addEventListener("aOnRowDblClick", (event) => {
  output.textContent = "Double-clicked " + event.detail.row.name;
});

// Right-click (or the context menu key) opens a menu for the row.
table.addEventListener("aOnRowContextMenu", (event) => {
  event.detail.originalEvent.preventDefault();
  menu.openAt(event.detail.x, event.detail.y);
});
menu.items = [
  { label: "Open", icon: "fa-solid:folder-open" },
  { label: "Duplicate", icon: "fa-solid:copy" },
  { separator: true },
  { label: "Archive", icon: "fa-solid:box-archive" },
];
menu.addEventListener("aOnItemSelect", (event) => {
  output.textContent = event.detail.item.label + ": " + table.contextMenuSelection.name;
});
// The highlighted row is cleared when the menu closes.
menu.addEventListener("aOnHide", () => {
  table.contextMenuSelection = null;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>aOnRowClick</code>, <code>aOnRowDblClick</code> and <code>aOnRowContextMenu</code> report
              the row and its index; clicks on buttons, links and inputs inside a row are ignored.
              Open an <code>any-contextmenu</code> at the event's <code>x</code>/<code>y</code>: the
              row stays highlighted through <code>contextMenuSelection</code> until the menu closes.
              The context menu key and Shift+F10 open it from a focused row too.{" "}
              <code>rowClass</code> and <code>rowStyle</code> style rows from their data, here dimming
              paused projects and bolding budgets over $150,000. Rows render in the table's shadow
              root, so the <code>rowClass</code> classes are styled through <code>externalStyles</code>.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={PROJECT_COLUMNS}
              value={PROJECT_ROWS}
              dataKey="id"
              contextMenuSelection={this.menuRow}
              externalStyles={this.rowStyles}
              rowClass={(row) => (row.status === "Paused" ? "project-paused" : "")}
              rowStyle={(row) => (row.budget > 150000 ? { fontWeight: "600" } : {})}
              onAOnRowClick={(event) => (this.lastEvent = `Clicked ${event.detail.row.name}`)}
              onAOnRowDblClick={(event) => (this.lastEvent = `Double-clicked ${event.detail.row.name}`)}
              onAOnRowContextMenu={(event) => {
                event.detail.originalEvent.preventDefault();
                this.menuRow = event.detail.row;
                this.menu?.openAt(event.detail.x, event.detail.y);
              }}
            ></any-data-table>
            <any-contextmenu
              ref={(el) => (this.menu = el)}
              items={this.items}
              onAOnHide={() => (this.menuRow = null)}
            ></any-contextmenu>
            <p class="any-data-table-demo-state">{this.lastEvent}</p>
          </div>
          <app-code code={this.code} selector="data-table-row-events"></app-code>
        </section>
      </Host>
    );
  }
}
