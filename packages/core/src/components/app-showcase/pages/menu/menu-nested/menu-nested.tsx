import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menu-nested",
  styleUrl: "menu-nested.scss",
  shadow: false,
  scoped: true,
})
export class MenuNested {
  @State() selected = "No item selected";

  private readonly items: MenuItem[] = [
    {
      label: "File",
      icon: "text:▤",
      items: [
        { label: "New" },
        {
          label: "Share",
          icon: "text:⇪",
          items: [
            { label: "Email" },
            { label: "Copy link" },
            { label: "Social" },
          ],
        },
      ],
    },
    {
      label: "Edit",
      icon: "text:✎",
      items: [{ label: "Undo" }, { label: "Redo" }],
    },
  ];

  public code: any = {
    basic: `<any-menu [items]="items"></any-menu>`,
    html: `<any-menu [items]="items" (aOnItemSelect)="selected = $event.detail.item.label"></any-menu>`,
    javascript: `const menu = document.querySelector("any-menu");\nmenu.addEventListener("aOnItemSelect", (event) => {\n  console.log(event.detail.item.label);\n});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="nested" textTitle="Nested submenus">
            <p>
              Submenus can be nested to any depth. Click a parent to open it;
              ArrowRight and ArrowLeft move between levels.
            </p>
          </app-docsectiontext>
          <div class="full-card menu-nested">
            <any-menu
              items={this.items}
              onAOnItemSelect={(event) =>
                (this.selected = event.detail.item.label)
              }
            ></any-menu>
            <p class="menu-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="menu-nested"></app-code>
        </section>
      </Host>
    );
  }
}
