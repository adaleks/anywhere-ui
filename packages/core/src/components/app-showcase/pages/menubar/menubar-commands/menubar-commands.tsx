import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menubar-commands",
  styleUrl: "menubar-commands.scss",
  shadow: false,
  scoped: true,
})
export class MenubarCommands {
  @State() selected = "No command selected";

  private readonly items: MenuItem[] = [
    {
      label: "File",
      items: [
        { label: "New", icon: "text:＋" },
        { label: "Open", icon: "text:▤" },
        { separator: true },
        { label: "Exit" },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", icon: "text:↺" },
        { label: "Redo", icon: "text:↻" },
      ],
    },
    {
      label: "View",
      items: [{ label: "Zoom in" }, { label: "Zoom out" }],
    },
  ];

  public code: any = {
    basic: `<any-menubar [items]="items"></any-menubar>`,
    html: `<any-menubar [items]="items" (aOnItemSelect)="selected = $event.detail.item.label"></any-menubar>`,
    javascript: `const menubar = document.querySelector("any-menubar");\nmenubar.addEventListener("aOnItemSelect", (event) => {\n  console.log(event.detail.item.label);\n});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="commands" textTitle="Application commands">
            <p>
              A menubar is a compact command surface for desktop-style apps.
              Icons, separators and nested items use the same model as Menu.
            </p>
          </app-docsectiontext>
          <div class="full-card menubar-commands">
            <any-menubar
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menubar>
            <p class="menubar-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="menubar-commands"></app-code>
        </section>
      </Host>
    );
  }
}
