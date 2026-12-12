import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menubar-basic",
  styleUrl: "menubar-basic.scss",
  shadow: false,
  scoped: true,
})
export class MenubarBasic {
  @State() selected = "No item selected";

  private readonly items: MenuItem[] = [
    { label: "File", items: [{ label: "New" }, { label: "Open" }] },
    { label: "Edit", items: [{ label: "Undo" }, { label: "Redo" }] },
    { label: "Help" },
  ];

  public code: any = {
    basic: `<any-menubar [items]="items"></any-menubar>`,
    html: `<any-menubar [items]="items" (aOnItemSelect)="selected = $event.detail.item.label"></any-menubar>`,
    javascript: `const menubar = document.querySelector("any-menubar");

menubar.addEventListener("aOnItemSelect", (event) => {
  console.log("selected:", event.detail.item.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Menubar renders the same menu model horizontally. Click a root
              item to open its submenu; keyboard navigation matches Menu.
            </p>
          </app-docsectiontext>
          <div class="full-card menubar-demo">
            <any-menubar
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menubar>
            <p class="menubar-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="menubar-basic"></app-code>
        </section>
      </Host>
    );
  }
}
