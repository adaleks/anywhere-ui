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
    { label: "Home", icon: "fa-solid:home", url: "/" },
    { label: "Library", icon: "fa-solid:book", url: "/library" },
    { label: "Data", icon: "text:▦" },
  ];

  public code: any = {
    basic: `<any-breadcrumb></any-breadcrumb>`,
    html: `<any-breadcrumb separator="›"></any-breadcrumb>`,
    javascript: `const breadcrumb = document.querySelector("any-breadcrumb");

// an Iconify name ("prefix:name"), a "text:" glyph or a CSS class
breadcrumb.items = [
  { label: "Home", icon: "fa-solid:home", url: "/" },
  { label: "Library", icon: "fa-solid:book", url: "/library" },
  { label: "Data", icon: "text:▦" },
];

breadcrumb.addEventListener("aOnItemSelect", (event) => {
  console.log(event.detail.item.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="icons" textTitle="Icons">
            <p>
              Items can render an icon before the label: an Iconify name such as{" "}
              <code>fa-solid:home</code>, a <code>text:</code> glyph or a CSS
              class. The separator is a plain string, so any glyph or text works.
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
