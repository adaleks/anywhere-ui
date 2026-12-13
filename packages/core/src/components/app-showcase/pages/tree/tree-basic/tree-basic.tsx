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
    basic: `<any-tree [nodes]="nodes"></any-tree>`,
    html: `<any-tree [nodes]="nodes"></any-tree>`,
    javascript: `const tree = document.querySelector("any-tree");
tree.nodes = nodes;`,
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
