import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem, MenuItemCommandEvent } from "../../../../../utils/menu-model";

@Component({
  tag: "breadcrumb-mobile",
  styleUrl: "breadcrumb-mobile.scss",
  shadow: false,
  scoped: true,
})
export class BreadcrumbMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() selected = "No page selected";

  // the demo keeps the showcase page: every item reports its label instead
  private readonly items: MenuItem[] = [
    { label: "Home", icon: "text:⌂", url: "#home" },
    { label: "Electronics", url: "#electronics" },
    { label: "Computers", url: "#computers" },
    { label: "Laptops", url: "#laptops" },
    { label: "ThinkPad X1 Carbon Gen 13 Aura Edition" },
  ];

  code: any = {
    basic: `<any-breadcrumb device-mode="mobile"></any-breadcrumb>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div class="breadcrumb-phone">
    <any-breadcrumb id="product-trail" device-mode="mobile" overflow-label="More pages"></any-breadcrumb>
  </div>
  <p>Selected: <span id="product-page">No page selected</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// One line with the middle pages behind "…" on phones, the full trail elsewhere.
setDeviceMode("auto");

const breadcrumb = document.getElementById("product-trail");
const output = document.getElementById("product-page");

breadcrumb.items = [
  { label: "Home", icon: "text:⌂", url: "/" },
  { label: "Electronics", url: "/electronics" },
  { label: "Computers", url: "/electronics/computers" },
  { label: "Laptops", url: "/electronics/computers/laptops" },
  { label: "ThinkPad X1 Carbon Gen 13 Aura Edition" },
];

// a link in the trail or a page picked in the "More pages" sheet
breadcrumb.addEventListener("aOnItemSelect", (event) => {
  output.textContent = event.detail.item.label;
  // a client-side router navigates itself instead of loading the page
  event.detail.originalEvent.preventDefault();
});`,
  };

  private readonly onSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.detail.originalEvent?.preventDefault();
    this.selected = event.detail.item.label;
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the trail never wraps: with more than three items
              the middle ones collapse into a <code>…</code> button that lists
              them in a bottom sheet, long labels are truncated so the current
              page keeps the most room, and the links are touch-sized. A
              listener can call <code>originalEvent.preventDefault()</code> to
              navigate with its own router, like with the links.
            </p>
          </app-docsectiontext>
          <div class="full-card breadcrumb-mobile">
            <div class="breadcrumb-mobile__phone">
              <any-breadcrumb
                items={this.items}
                deviceMode="mobile"
                overflowLabel="More pages"
                onAOnItemSelect={this.onSelect}
              ></any-breadcrumb>
            </div>
            <p class="breadcrumb-mobile__state">
              Selected: <strong>{this.selected}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="breadcrumb-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
