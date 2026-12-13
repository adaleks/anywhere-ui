import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "contextmenu-examples",
  styleUrl: "contextmenu-examples.scss",
  shadow: false,
  scoped: true,
})
export class ContextmenuExamples {
  @Prop() textId: string = "nested";
  @State() selected = "No action selected";

  private get items(): MenuItem[] {
    if (this.textId === "disabled") {
      return [
        { label: "Copy", icon: "text:⧉" },
        { label: "Paste", disabled: true },
        { separator: true },
        { label: "Delete", disabled: true },
      ];
    }
    return [
      { label: "Copy", icon: "text:⧉" },
      {
        label: "Share",
        icon: "text:⇪",
        items: [{ label: "Email" }, { label: "Copy link" }],
      },
      { separator: true },
      { label: "Delete", icon: "text:×" },
    ];
  }

  render() {
    const variant = this.textId || "nested";
    return (
      <Host>
        <section class="py-4">
          {variant === "keyboard" ? (
            <app-docsectiontext textId={variant} textTitle="Keyboard">
              <p>
                Focus the target and press Shift+F10 to open the menu. Use the
                arrow keys to navigate and Escape to close.
              </p>
            </app-docsectiontext>
          ) : variant === "disabled" ? (
            <app-docsectiontext textId={variant} textTitle="Disabled items">
              <p>
                Disabled items are skipped by keyboard navigation and cannot be
                selected.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Nested">
              <p>
                Context menus can contain nested submenus and separators, just
                like Menu.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card contextmenu-example">
            <any-contextmenu
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            >
              <div class="context-target" tabindex="0">
                {variant === "keyboard"
                  ? "Focus me, then press Shift+F10"
                  : "Right click for actions"}
              </div>
            </any-contextmenu>
            <p class="context-state">{this.selected}</p>
          </div>
          <app-code
            code={{
              basic: `<any-contextmenu><button>Right click</button></any-contextmenu>`,
              html: `<div class="full-card">
  <any-contextmenu>
    <button>Right click me</button>
  </any-contextmenu>
</div>`,
              javascript: `const contextmenu = document.querySelector("any-contextmenu");
contextmenu.items = [
  { label: "Copy", icon: "fa-solid:copy" },
  { label: "Rename", icon: "fa-solid:pen" },
  { separator: true },
  { label: "Delete", icon: "fa-solid:trash" },
];

contextmenu.addEventListener("aOnItemSelect", (event) => {
  console.log("action", event.detail.item.label);
});`,
            }}
            selector="contextmenu-examples"
          ></app-code>
        </section>
      </Host>
    );
  }
}
