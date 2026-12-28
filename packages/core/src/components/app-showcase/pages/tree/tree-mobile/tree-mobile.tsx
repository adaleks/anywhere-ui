import { Component, Host, Prop, State, h } from "@stencil/core";

/** A project six levels deep: the compact mobile indentation keeps it readable at 320px. */
const NODES = [
  {
    key: "app",
    label: "mobile-app",
    children: [
      {
        key: "src",
        label: "src",
        children: [
          {
            key: "features",
            label: "features",
            children: [
              {
                key: "checkout",
                label: "checkout",
                children: [
                  {
                    key: "payment",
                    label: "payment",
                    children: [
                      { key: "card-form", label: "card-form.component.ts" },
                      { key: "card-validation", label: "card-validation.spec.ts" },
                    ],
                  },
                  { key: "cart", label: "cart.store.ts" },
                ],
              },
            ],
          },
          { key: "main", label: "main.ts" },
        ],
      },
      { key: "package", label: "package.json" },
    ],
  },
  { key: "docs", label: "docs", children: [{ key: "readme", label: "README.md" }] },
  { key: "archive", label: "archive (read-only)", disabled: true, children: [{ key: "old", label: "v1.zip" }] },
];

const EXPANDED = ["app", "src", "features", "checkout", "payment"];

@Component({
  tag: "tree-mobile",
  styleUrl: "tree-mobile.scss",
  shadow: false,
  scoped: true,
})
export class TreeMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() selectedKeys: string[] = ["card-form"];

  @State() expandedKeys: string[] = EXPANDED;

  code: any = {
    basic: `<any-tree checkbox selection-mode="multiple" device-mode="mobile"></any-tree>`,

    html: `<div class="full-card">
  <any-tree id="files" checkbox selection-mode="multiple" device-mode="mobile"></any-tree>
  <p>Selected: <strong id="files-state">card-form.component.ts</strong></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized rows and a compact indentation on phones and tablets.
setDeviceMode("auto");

const nodes = [
  { key: "app", label: "mobile-app", children: [
    { key: "src", label: "src", children: [
      { key: "features", label: "features", children: [
        { key: "checkout", label: "checkout", children: [
          { key: "payment", label: "payment", children: [
            { key: "card-form", label: "card-form.component.ts" },
            { key: "card-validation", label: "card-validation.spec.ts" },
          ] },
          { key: "cart", label: "cart.store.ts" },
        ] },
      ] },
      { key: "main", label: "main.ts" },
    ] },
    { key: "package", label: "package.json" },
  ] },
  { key: "docs", label: "docs", children: [{ key: "readme", label: "README.md" }] },
  { key: "archive", label: "archive (read-only)", disabled: true, children: [{ key: "old", label: "v1.zip" }] },
];

const tree = document.getElementById("files");
const state = document.getElementById("files-state");
tree.nodes = nodes;
tree.expandedKeys = ["app", "src", "features", "checkout", "payment"];
tree.selectedKeys = ["card-form"];

const labels = new Map();
const collect = (list) => list.forEach((node) => {
  labels.set(node.key, node.label);
  if (node.children) collect(node.children);
});
collect(nodes);

tree.addEventListener("treeSelectionChange", (event) => {
  state.textContent = event.detail.keys.map((key) => labels.get(key)).join(", ") || "nothing";
});`,
  };

  private label(key: string, nodes: any[] = NODES): string | undefined {
    for (const node of nodes) {
      if (node.key === key) return node.label;
      const found = node.children && this.label(key, node.children);
      if (found) return found;
    }
    return undefined;
  }

  render() {
    const selected = this.selectedKeys.map((key) => this.label(key)).filter(Boolean);
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the rows, toggles and checkboxes are touch-sized,
              the indentation per level is compact so a file six levels deep
              still fits a 320px screen, and a pressed row gets feedback
              instead of a hover state. Selection, expansion and the keyboard
              work as on the desktop.
            </p>
          </app-docsectiontext>
          <div class="full-card tree-mobile">
            <any-tree
              class="tree-mobile__tree"
              nodes={NODES}
              checkbox
              selectionMode="multiple"
              deviceMode="mobile"
              expandedKeys={this.expandedKeys}
              selectedKeys={this.selectedKeys}
              onAOnNodeToggle={(event) =>
                (this.expandedKeys = event.detail.expanded
                  ? [...this.expandedKeys, event.detail.node.key as string]
                  : this.expandedKeys.filter((key) => key !== event.detail.node.key))
              }
              onTreeSelectionChange={(event) => (this.selectedKeys = event.detail.keys)}
            ></any-tree>
            <p class="tree-mobile__state">
              Selected: <strong>{selected.length ? selected.join(", ") : "nothing"}</strong>
              <br />
              Open folders: <strong>{this.expandedKeys.length}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="tree-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
