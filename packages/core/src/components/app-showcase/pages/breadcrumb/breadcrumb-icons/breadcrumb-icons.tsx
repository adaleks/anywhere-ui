import { Component, Host, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "breadcrumb-icons",
  styleUrl: "breadcrumb-icons.scss",
  shadow: false,
  scoped: true,
})
export class BreadcrumbIcons {
  private readonly items: MenuItem[] = [
    { label: "Home", icon: "text:⌂", url: "/" },
    { label: "Library", icon: "text:▤", url: "/library" },
    { label: "Data", icon: "text:▦" },
  ];

  public code: any = {
    basic: `<any-breadcrumb [items]="items"></any-breadcrumb>`,
    html: `<any-breadcrumb [items]="items" separator="›"></any-breadcrumb>`,
    javascript: `const breadcrumb = document.querySelector("any-breadcrumb");\nbreadcrumb.addEventListener("aOnItemSelect", (event) => {\n  console.log(event.detail.item.label);\n});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="icons" textTitle="Icons">
            <p>
              Items can render an icon before the label. The separator is a
              plain string, so any glyph or text works.
            </p>
          </app-docsectiontext>
          <div class="full-card breadcrumb-icons">
            <any-breadcrumb items={this.items} separator="›"></any-breadcrumb>
          </div>
          <app-code code={this.code} selector="breadcrumb-icons"></app-code>
        </section>
      </Host>
    );
  }
}
