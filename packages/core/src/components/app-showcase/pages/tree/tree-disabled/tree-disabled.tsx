import { Component, Host, Prop, h } from "@stencil/core";

const NODES = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
  { key: "disabled", label: "generated (disabled)", disabled: true },
  { key: "readme", label: "README.md" },
];

@Component({ tag: "tree-disabled", shadow: false, scoped: true })
export class TreeDisabled {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-tree></any-tree>`,
    html: `<div class="full-card">
  <any-tree></any-tree>
</div>`,
    javascript: `const nodes = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
  { key: "generated", label: "generated (disabled)", disabled: true },
  { key: "readme", label: "README.md" },
];

const tree = document.querySelector("any-tree");
tree.nodes = nodes;
tree.selectionMode = "single";

tree.addEventListener("aOnNodeSelect", (event) => {
  console.log("selected", event.detail.node.key);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Individual nodes can be disabled while the rest of the tree remains interactive.</p>
          </app-docsectiontext>
          <div class="full-card"><any-tree nodes={NODES}></any-tree></div>
          <app-code code={this.code} selector="tree-disabled"></app-code>
        </section>
      </Host>
    );
  }
}
