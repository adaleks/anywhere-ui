import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menu-examples",
  styleUrl: "menu-examples.scss",
  shadow: false,
  scoped: true,
})
export class MenuExamples {
  @Prop() textId: string = "icons";
  @State() selected = "No item selected";

  private get items(): MenuItem[] {
    if (this.textId === "scrollable") {
      return Array.from({ length: 14 }, (_, index) => ({
        label: `Command ${index + 1}`,
        icon: index % 2 === 0 ? "text:•" : undefined,
      }));
    }
    return [
      { label: "New file", icon: "text:＋" },
      { label: "Open", icon: "text:▤" },
      { separator: true },
      { label: "Save", icon: "text:✓" },
      { label: "Disabled", disabled: true },
    ];
  }

  render() {
    const variant = this.textId || "icons";
    return (
      <Host>
        <section class="py-4">
          {variant === "scrollable" ? (
            <app-docsectiontext textId={variant} textTitle="Scrollable">
              <p>
                Large menus can scroll inside a constrained container while
                keeping keyboard navigation inside the menu.
              </p>
            </app-docsectiontext>
          ) : variant === "events" ? (
            <app-docsectiontext textId={variant} textTitle="Events">
              <p>
                <code>aOnItemSelect</code> reports the selected item and the
                original DOM event.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Icons and disabled">
              <p>
                Icons, separators and disabled items are part of the menu model.
                Disabled items are skipped by keyboard navigation.
              </p>
            </app-docsectiontext>
          )}
          <div class={`full-card menu-example ${variant === "scrollable" ? "menu-example--scroll" : ""}`}>
            <any-menu
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menu>
            <p class="menu-state">{this.selected}</p>
          </div>
          <app-code
            code={{
              basic: `<any-menu></any-menu>`,
              html: `<div class="full-card">
  <any-menu></any-menu>
</div>`,
              javascript: `const menu = document.querySelector("any-menu");
menu.items = [
  { label: "File", items: [{ label: "New" }, { label: "Open" }] },
  { label: "Edit", items: [{ label: "Copy" }, { label: "Paste" }] },
];

menu.addEventListener("aOnItemSelect", (event) => {
  console.log("command", event.detail.item.label);
});`,
            }}
            selector="menu-examples"
          ></app-code>
        </section>
      </Host>
    );
  }
}
