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
    { label: "New file", icon: "text:▤" },
    {
      label: "Open recent",
      icon: "text:↺",
      items: [{ label: "Project A" }, { label: "Project B" }],
    },
    { separator: true },
    { label: "Settings", icon: "text:⚙" },
    { label: "Disabled", disabled: true },
  ];

  public code: any = {
    basic: `<any-menu [items]="items"></any-menu>`,
    html: `<any-menu [items]="items" (aOnItemSelect)="selected = $event.detail.item.label"></any-menu>`,
    javascript: `const menu = document.querySelector("any-menu");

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
