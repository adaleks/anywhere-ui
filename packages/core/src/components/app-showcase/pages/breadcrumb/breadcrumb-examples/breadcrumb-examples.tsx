import { Component, Host, Prop, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "breadcrumb-examples",
  styleUrl: "breadcrumb-examples.scss",
  shadow: false,
  scoped: true,
})
export class BreadcrumbExamples {
  @Prop() textId: string = "separator";

  private readonly links: MenuItem[] = [
    { label: "Home", url: "/" },
    { label: "Products", url: "/products" },
    { label: "Details" },
  ];

  private readonly long: MenuItem[] = [
    { label: "Home", url: "/" },
    { label: "Workspace", url: "/workspace" },
    { label: "Projects", url: "/projects" },
    { label: "AnywhereUI", url: "/projects/anywhere" },
    { label: "Settings" },
  ];

  private readonly disabled: MenuItem[] = [
    { label: "Home", url: "/" },
    { label: "Archived", disabled: true },
    { label: "Current" },
  ];

  render() {
    const variant = this.textId || "separator";
    const items =
      variant === "long" ? this.long : variant === "disabled" ? this.disabled : this.links;
    return (
      <Host>
        <section class="py-4">
          {variant === "links" ? (
            <app-docsectiontext textId={variant} textTitle="Links">
              <p>
                Items with a URL render as anchors; items without one render as
                the current-page label.
              </p>
            </app-docsectiontext>
          ) : variant === "disabled" ? (
            <app-docsectiontext textId={variant} textTitle="Disabled">
              <p>
                A disabled item keeps its place in the trail but cannot be
                activated.
              </p>
            </app-docsectiontext>
          ) : variant === "long" ? (
            <app-docsectiontext textId={variant} textTitle="Long trail">
              <p>
                Long trails wrap on small screens without losing the current-page
                marker.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Separator">
              <p>
                The separator is a string, so you can use a slash, chevron or
                any glyph that fits the design.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card breadcrumb-example">
            <any-breadcrumb
              items={items}
              separator={variant === "separator" ? "›" : "/"}
            ></any-breadcrumb>
          </div>
          <app-code
            code={{
              basic: `<any-breadcrumb></any-breadcrumb>`,
              html: `<div class="full-card">
  <any-breadcrumb separator="›"></any-breadcrumb>
</div>`,
              javascript: `const breadcrumb = document.querySelector("any-breadcrumb");
breadcrumb.items = [
  { label: "Home", url: "/" },
  { label: "Components" },
  { label: "Breadcrumb" },
];

breadcrumb.addEventListener("aOnItemSelect", (event) => {
  console.log("selected", event.detail.item.label);
});`,
            }}
            selector="breadcrumb-examples"
          ></app-code>
        </section>
      </Host>
    );
  }
}
