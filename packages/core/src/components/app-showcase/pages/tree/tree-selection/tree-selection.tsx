import { Component, Host, Prop, State, h } from "@stencil/core";

const NODES = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }, { key: "components", label: "components" }] },
  { key: "docs", label: "docs", children: [{ key: "readme", label: "README.md" }] },
];

@Component({ tag: "tree-selection", shadow: false, scoped: true })
export class TreeSelection {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() keys = ["app"];

  public code: any = {
    basic: `<any-tree selection-mode="multiple"></any-tree>`,
    html: `<div class="full-card">
  <any-tree selection-mode="multiple"></any-tree>
</div>`,
    javascript: `const nodes = [
  { key: "src", label: "src", children: [
    { key: "app", label: "app" },
    { key: "components", label: "components" },
  ] },
  { key: "docs", label: "docs", children: [
    { key: "readme", label: "README.md" },
  ] },
  { key: "package", label: "package.json" },
];

const tree = document.querySelector("any-tree");
tree.nodes = nodes;
tree.selectionMode = "multiple";
tree.selectedKeys = ["app"];
tree.expandedKeys = ["src", "docs"];

tree.addEventListener("treeSelectionChange", (event) => {
  console.log("selection", event.detail.keys);
  console.log("last node", event.detail.node?.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Single or multiple selection is controlled through selectedKeys and the treeSelectionChange event.</p>
          </app-docsectiontext>
          <div class="full-card">
            <any-tree
              nodes={NODES}
              selectionMode="multiple"
              selectedKeys={this.keys}
              onTreeSelectionChange={(event) => (this.keys = event.detail.keys)}
            ></any-tree>
          </div>
          <app-code code={this.code} selector="tree-selection"></app-code>
        </section>
      </Host>
    );
  }
}
