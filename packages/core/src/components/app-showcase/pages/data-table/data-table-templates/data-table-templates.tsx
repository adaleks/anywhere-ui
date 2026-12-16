import { Component, Host, Prop, h } from "@stencil/core";
import { SIMPLE_COLUMNS, DEMO_ROWS } from "../demo-data";

@Component({
  tag: "data-table-templates",
  shadow: false,
  scoped: true,
})
export class DataTableTemplates {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-data-table></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table></any-data-table>
</div>`,
    javascript: `const columns = [
  {
    field: "name",
    header: "Name",
    // A body template returns text or a DOM node.
    body: (row) => {
      const strong = document.createElement("strong");
      strong.textContent = row.name;
      return strong;
    },
  },
  {
    field: "role",
    header: "Role",
    body: (row) => {
      const role = document.createElement("span");
      role.className = "role";
      role.textContent = row.role;
      return role;
    },
  },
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

  private columns = [
    { ...SIMPLE_COLUMNS[0], body: (row: any) => <strong>{row.name}</strong> },
    { ...SIMPLE_COLUMNS[1] },
    {
      ...SIMPLE_COLUMNS[2],
      body: (row: any) => (
        <span
          class={`any-data-table-status any-data-table-status-${row.status.toLowerCase()}`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Use a column body function when a field needs custom content such
              as an icon, avatar, link or status chip.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              columns={this.columns}
              value={DEMO_ROWS}
            ></any-data-table>
          </div>
          <app-code code={this.code} selector="data-table-templates"></app-code>
        </section>
      </Host>
    );
  }
}
