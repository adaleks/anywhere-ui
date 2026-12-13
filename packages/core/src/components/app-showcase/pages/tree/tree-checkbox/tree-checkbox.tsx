import { Component, Host, Prop, State, h } from "@stencil/core";

const NODES = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }, { key: "components", label: "components" }] },
  { key: "docs", label: "docs", children: [{ key: "readme", label: "README.md" }] },
];

@Component({ tag: "tree-checkbox", shadow: false, scoped: true })
export class TreeCheckbox {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() keys = ["components"];

  public code: any = {
    basic: `<any-tree [nodes]="nodes" checkbox selectionMode="multiple"></any-tree>`,
    html: `<any-tree [nodes]="nodes" checkbox selectionMode="multiple"></any-tree>`,
    javascript: `const tree = document.querySelector("any-tree");
tree.checkbox = true;
tree.selectionMode = "multiple";`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Checkbox mode adds a package checkbox to every node and uses the same selection contract.</p>
          </app-docsectiontext>
          <div class="full-card">
            <any-tree
              nodes={NODES}
              checkbox
              selectionMode="multiple"
              selectedKeys={this.keys}
              onTreeSelectionChange={(event) => (this.keys = event.detail.keys)}
            ></any-tree>
          </div>
          <app-code code={this.code} selector="tree-checkbox"></app-code>
        </section>
      </Host>
    );
  }
}
