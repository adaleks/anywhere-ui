import { Component, Host, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "contextmenu-table",
  styleUrl: "contextmenu-table.scss",
  shadow: false,
  scoped: true,
})
export class ContextMenuTable {
  @State() selected = "Right click a row";

  private readonly items: MenuItem[] = [
    { label: "Edit", icon: "fa-solid:pen" },
    { label: "Duplicate", icon: "fa-solid:copy" },
    { separator: true },
    { label: "Delete", icon: "fa-solid:trash" },
  ];

  private readonly rows = ["Ada Lovelace", "Grace Hopper", "Margaret Hamilton"];

  public code: any = {
    basic: `<any-contextmenu [items]="items"><button>Right click</button></any-contextmenu>`,
    html: `<any-contextmenu [items]="items" (aOnItemSelect)="onAction($event)">
  <table class="context-table">…</table>
</any-contextmenu>`,
    javascript: `const contextmenu = document.querySelector("any-contextmenu");\ncontextmenu.addEventListener("aOnItemSelect", (event) => {\n  console.log(event.detail.item.label);\n});`,
  };

  private action(label: string) {
    this.selected = `${label} · ${this.selected}`;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="table" textTitle="Table row actions">
            <p>
              A common pattern is a context menu for table rows. Right click any
              row and choose an action.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-contextmenu
              items={this.items}
              onAOnItemSelect={(event) => this.action(event.detail.item.label)}
            >
              <table class="context-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {this.rows.map((name) => (
                    <tr
                      onContextMenu={() => (this.selected = name)}
                      tabindex="0"
                    >
                      <td>{name}</td>
                      <td>Engineer</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </any-contextmenu>
            <p class="context-state">{this.selected}</p>
          </div>
          <app-code code={this.code} selector="contextmenu-table"></app-code>
        </section>
      </Host>
    );
  }
}
