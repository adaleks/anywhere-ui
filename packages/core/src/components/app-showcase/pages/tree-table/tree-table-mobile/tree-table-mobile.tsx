import { Component, Host, Prop, State, h } from "@stencil/core";

type Key = string | number;

const task = (key: string, name: string, owner: string, children?: any[]) => ({
  key,
  data: { name, owner },
  ...(children ? { children } : {}),
});

/** A release plan five levels deep: the compact mobile indentation keeps it readable at 320px. */
const TASKS = [
  task("release", "Release 2.0", "Ada", [
    task("app", "Mobile app", "Grace", [
      task("checkout", "Checkout", "Linus", [
        task("payment", "Payment step", "Linus", [
          task("card", "Card form validation", "Margaret"),
          task("wallet", "Wallet buttons", "Margaret"),
        ]),
        task("cart", "Cart summary", "Ken"),
      ]),
      task("onboarding", "Onboarding", "Grace"),
    ]),
    task("docs", "Release notes", "Ada"),
  ]),
  { ...task("archive", "Release 1.x (archived)", "Ada", [task("old", "Hotfix 1.4.2", "Ken")]), disabled: true },
];

const EXPANDED = ["release", "app", "checkout", "payment"];

const COLUMNS: any[] = [
  { field: "name", header: "Task", expander: true },
  { field: "owner", header: "Owner" },
];

@Component({
  tag: "tree-table-mobile",
  styleUrl: "tree-table-mobile.scss",
  shadow: false,
  scoped: true,
})
export class TreeTableMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() selectedKeys: Key[] = ["card"];

  @State() expandedKeys: Key[] = EXPANDED;

  code: any = {
    basic: `<any-tree-table selection-mode="checkbox" device-mode="mobile"></any-tree-table>`,

    html: `<div class="full-card">
  <any-tree-table id="tasks" selection-mode="checkbox" device-mode="mobile"></any-tree-table>
  <p>Checked: <strong id="tasks-state">Card form validation</strong></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized rows, toggles and checkboxes and a compact indentation on phones and tablets.
setDeviceMode("auto");

const task = (key, name, owner, children) => ({ key, data: { name, owner }, ...(children ? { children } : {}) });
const tasks = [
  task("release", "Release 2.0", "Ada", [
    task("app", "Mobile app", "Grace", [
      task("checkout", "Checkout", "Linus", [
        task("payment", "Payment step", "Linus", [
          task("card", "Card form validation", "Margaret"),
          task("wallet", "Wallet buttons", "Margaret"),
        ]),
        task("cart", "Cart summary", "Ken"),
      ]),
      task("onboarding", "Onboarding", "Grace"),
    ]),
    task("docs", "Release notes", "Ada"),
  ]),
  { ...task("archive", "Release 1.x (archived)", "Ada", [task("old", "Hotfix 1.4.2", "Ken")]), disabled: true },
];

const table = document.getElementById("tasks");
const state = document.getElementById("tasks-state");
table.columns = [
  { field: "name", header: "Task", expander: true },
  { field: "owner", header: "Owner" },
];
table.value = tasks;
table.expandedKeys = ["release", "app", "checkout", "payment"];
table.selectedKeys = ["card"];

const names = new Map();
const collect = (list) => list.forEach((node) => {
  names.set(node.key, node.data.name);
  if (node.children) collect(node.children);
});
collect(tasks);

table.addEventListener("selectedKeysChange", (event) => {
  state.textContent = event.detail.keys.map((key) => names.get(key)).join(", ") || "nothing";
});`,
  };

  private nameOf(key: Key, nodes: any[] = TASKS): string | undefined {
    for (const node of nodes) {
      if (node.key === key) return node.data.name;
      const found = node.children && this.nameOf(key, node.children);
      if (found) return found;
    }
    return undefined;
  }

  render() {
    const checked = this.selectedKeys.map((key) => this.nameOf(key)).filter(Boolean);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the rows, toggles and checkboxes are touch-sized, the indentation per level is compact so
              a task five levels deep still fits a 320px screen, the table scrolls sideways when its columns do not
              fit, and a pressed row gets feedback instead of a hover state. Selection, expansion and the keyboard work
              as on the desktop.
            </p>
          </app-docsectiontext>
          <div class="full-card tree-table-mobile">
            <any-tree-table
              class="tree-table-mobile__table"
              value={TASKS}
              columns={COLUMNS}
              selectionMode="checkbox"
              deviceMode="mobile"
              expandedKeys={this.expandedKeys}
              selectedKeys={this.selectedKeys}
              onAOnNodeToggle={(event) =>
                (this.expandedKeys = event.detail.expanded
                  ? [...this.expandedKeys, event.detail.node.key]
                  : this.expandedKeys.filter((key) => key !== event.detail.node.key))
              }
              onSelectedKeysChange={(event) => (this.selectedKeys = event.detail.keys)}
            ></any-tree-table>
            <p class="tree-table-mobile__state">
              Checked: <strong>{checked.length ? checked.join(", ") : "nothing"}</strong>
              <br />
              Open tasks: <strong>{this.expandedKeys.length}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="tree-table-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
