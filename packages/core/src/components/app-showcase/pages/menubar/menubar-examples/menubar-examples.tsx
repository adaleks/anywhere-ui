import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menubar-examples",
  styleUrl: "menubar-examples.scss",
  shadow: false,
  scoped: true,
})
export class MenubarExamples {
  @Prop() textId: string = "nested";
  @State() selected = "No command selected";

  private readonly items: MenuItem[] = [
    {
      label: "File",
      items: [
        { label: "New", icon: "text:＋" },
        {
          label: "Share",
          items: [{ label: "Email" }, { label: "Copy link" }],
        },
      ],
    },
    { label: "Edit", items: [{ label: "Undo" }, { label: "Disabled", disabled: true }] },
    { label: "Help", icon: "text:?" },
  ];

  render() {
    const variant = this.textId || "nested";
    return (
      <Host>
        <section class="py-4">
          {variant === "disabled" ? (
            <app-docsectiontext textId={variant} textTitle="Disabled items">
              <p>
                Disabled submenu items are skipped by the keyboard and cannot be
                selected.
              </p>
            </app-docsectiontext>
          ) : variant === "icons" ? (
            <app-docsectiontext textId={variant} textTitle="Icons">
              <p>
                Root items and submenu items can both carry icons.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Nested submenus">
              <p>
                Menubar supports three levels of navigation with the same
                keyboard model as Menu.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card menubar-example">
            <any-menubar
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menubar>
            <p class="menubar-state">{this.selected}</p>
          </div>
          <app-code
            code={{
              basic: `<any-menubar></any-menubar>`,
              html: `<div class="full-card">
  <any-menubar></any-menubar>
</div>`,
              javascript: `const menubar = document.querySelector("any-menubar");
menubar.items = [
  { label: "File", items: [{ label: "New" }, { label: "Open" }] },
  { label: "View", items: [{ label: "Zoom in" }, { label: "Zoom out" }] },
];

menubar.addEventListener("aOnItemSelect", (event) => {
  console.log("command", event.detail.item.label);
});`,
            }}
            selector="menubar-examples"
          ></app-code>
        </section>
      </Host>
    );
  }
}
