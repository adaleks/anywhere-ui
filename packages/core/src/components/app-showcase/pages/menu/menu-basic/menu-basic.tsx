import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menu-basic",
  styleUrl: "menu-basic.scss",
  shadow: false,
  scoped: true,
})
export class MenuBasic {
  @State() selected = "No item selected";

  private readonly items: MenuItem[] = [
    { label: "New file", icon: "fa-solid:file" },
    {
      label: "Open recent",
      icon: "fa-solid:history",
      items: [{ label: "Project A" }, { label: "Project B" }],
    },
    { separator: true },
    { label: "Settings", icon: "fa-solid:cog" },
    { label: "Disabled", disabled: true },
  ];

  public code: any = {
    basic: `<any-menu></any-menu>`,
    html: `<div class="full-card">
  <any-menu></any-menu>
</div>`,
    javascript: `const menu = document.querySelector("any-menu");

menu.items = [
  { label: "New file", icon: "fa-solid:file" },
  {
    label: "Open recent",
    icon: "fa-solid:history",
    items: [{ label: "Project A" }, { label: "Project B" }],
  },
  { separator: true },
  { label: "Settings", icon: "fa-solid:cog" },
  { label: "Disabled", disabled: true },
];

menu.addEventListener("aOnItemSelect", (event) => {
  console.log("selected:", event.detail.item.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Menu supports separators, disabled items, icons and nested
              submenus. Use the arrow keys to navigate and Escape to close a
              submenu.
            </p>
          </app-docsectiontext>
          <div class="full-card menu-demo">
            <any-menu
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menu>
            <p class="menu-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="menu-basic"></app-code>
        </section>
      </Host>
    );
  }
}
