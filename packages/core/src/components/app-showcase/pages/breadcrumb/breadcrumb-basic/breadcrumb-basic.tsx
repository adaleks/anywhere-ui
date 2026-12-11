import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "breadcrumb-basic",
  styleUrl: "breadcrumb-basic.scss",
  shadow: false,
  scoped: true,
})
export class BreadcrumbBasic {
  @State() selected = "No item selected";

  private readonly items: MenuItem[] = [
    { label: "Home", url: "/" },
    { label: "Components" },
    { label: "Breadcrumb" },
  ];

  public code: any = {
    basic: `<any-breadcrumb [items]="items"></any-breadcrumb>`,
    html: `<any-breadcrumb [items]="items" separator="/"></any-breadcrumb>`,
    javascript: `const breadcrumb = document.querySelector("any-breadcrumb");

breadcrumb.addEventListener("aOnItemSelect", (event) => {
  console.log("navigate to:", event.detail.item.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              The breadcrumb renders an ordered trail with a configurable
              separator and marks the final item as the current page.
            </p>
          </app-docsectiontext>
          <div class="full-card breadcrumb-demo">
            <any-breadcrumb
              items={this.items}
              separator="/"
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-breadcrumb>
            <any-breadcrumb
              items={this.items}
              separator="›"
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-breadcrumb>
            <p class="breadcrumb-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="breadcrumb-basic"></app-code>
        </section>
      </Host>
    );
  }
}
