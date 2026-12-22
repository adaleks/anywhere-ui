import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menu-mobile",
  styleUrl: "menu-mobile.scss",
  shadow: false,
  scoped: true,
})
export class MenuMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() selected = "none";

  private readonly items: MenuItem[] = [
    {
      label: "Open recent",
      icon: "text:↺",
      items: [{ label: "Budget 2026" }, { label: "Roadmap" }, { label: "Team notes" }],
    },
    {
      label: "Share",
      icon: "text:⇪",
      items: [
        { label: "Email" },
        { label: "Copy link" },
        {
          label: "Export",
          items: [{ label: "PDF" }, { label: "Spreadsheet" }],
        },
      ],
    },
    { separator: true },
    { label: "Settings", icon: "text:⚙" },
    { label: "Archive", icon: "text:▣", disabled: true },
  ];

  code: any = {
    basic: `<any-menu device-mode="mobile"></any-menu>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div class="menu-mobile__card">
    <any-menu id="files-menu" aria-label="Files" device-mode="mobile"></any-menu>
  </div>
  <p>Selected: <span id="files-selected">none</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Drill-down submenus on phones and tablets, flyouts elsewhere.
setDeviceMode("auto");

const menu = document.getElementById("files-menu");
const selected = document.getElementById("files-selected");

menu.items = [
  {
    label: "Open recent",
    icon: "text:↺",
    items: [{ label: "Budget 2026" }, { label: "Roadmap" }, { label: "Team notes" }],
  },
  {
    label: "Share",
    icon: "text:⇪",
    items: [
      { label: "Email" },
      { label: "Copy link" },
      { label: "Export", items: [{ label: "PDF" }, { label: "Spreadsheet" }] },
    ],
  },
  { separator: true },
  { label: "Settings", icon: "text:⚙" },
  { label: "Archive", icon: "text:▣", disabled: true },
];

menu.addEventListener("aOnItemSelect", (event) => {
  selected.textContent = event.detail.item.label;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the menu is a full-width list of touch-sized items
              and a submenu opens in place instead of a flyout: the list slides
              to the submenu's items, with a back item at the top that returns
              to the parent level. Hover never opens anything; ArrowRight and
              ArrowLeft (or Escape) move between levels from a keyboard.
            </p>
          </app-docsectiontext>
          <div class="full-card menu-mobile">
            <div class="menu-mobile__card">
              <any-menu
                items={this.items}
                ariaLabel="Files"
                deviceMode="mobile"
                onAOnItemSelect={(event) => (this.selected = event.detail.item.label)}
              ></any-menu>
            </div>
            <p class="menu-mobile__state">
              Selected: <strong>{this.selected}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="menu-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
