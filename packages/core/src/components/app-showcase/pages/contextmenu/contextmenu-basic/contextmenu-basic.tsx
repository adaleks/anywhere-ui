import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "contextmenu-basic",
  styleUrl: "contextmenu-basic.scss",
  shadow: false,
  scoped: true,
})
export class ContextMenuBasic {
  @State() selected = "No item selected";

  private readonly items: MenuItem[] = [
    { label: "Copy", icon: "fa-solid:copy" },
    { label: "Paste", icon: "fa-solid:paste" },
    { separator: true },
    { label: "Delete", icon: "fa-solid:trash" },
  ];

  public code: any = {
    basic: `<any-contextmenu [items]="items"><button>Right click</button></any-contextmenu>`,
    html: `<any-contextmenu [items]="items" (aOnItemSelect)="selected = $event.detail.item.label">
  <div class="context-area">Right click or press Shift+F10</div>
</any-contextmenu>`,
    javascript: `const contextmenu = document.querySelector("any-contextmenu");

contextmenu.addEventListener("aOnItemSelect", (event) => {
  console.log("action:", event.detail.item.label);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              ContextMenu opens at the pointer position, or from the keyboard
              with Shift+F10. The panel is clamped to the viewport.
            </p>
          </app-docsectiontext>
          <div class="full-card contextmenu-demo">
            <any-contextmenu
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            >
              <div class="context-area" tabindex="0">
                Right click or press Shift+F10
              </div>
            </any-contextmenu>
            <p class="contextmenu-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="contextmenu-basic"></app-code>
        </section>
      </Host>
    );
  }
}
