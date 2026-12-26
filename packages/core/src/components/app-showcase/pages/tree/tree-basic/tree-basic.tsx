import { Component, Host, Prop, h } from "@stencil/core";

const NODES = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }, { key: "components", label: "components" }] },
  { key: "docs", label: "docs", children: [{ key: "readme", label: "README.md" }] },
  { key: "package", label: "package.json" },
];

@Component({ tag: "tree-basic", shadow: false, scoped: true })
export class TreeBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-tree></any-tree>`,
    html: `<div class="full-card">
  <any-tree></any-tree>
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
tree.selectionMode = "single";
tree.expandedKeys = ["src"];

tree.addEventListener("aOnNodeSelect", (event) => {
  console.log("selected", event.detail.node.key);
});
tree.addEventListener("aOnNodeToggle", (event) => {
  console.log("expanded", event.detail.node.key, event.detail.expanded);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Nodes expand and collapse from the toggle, with nested groups kept inside the tree.</p>
          </app-docsectiontext>
          <div class="full-card"><any-tree nodes={NODES}></any-tree></div>
          <app-code code={this.code} selector="tree-basic"></app-code>
        </section>
      </Host>
    );
  }
}
