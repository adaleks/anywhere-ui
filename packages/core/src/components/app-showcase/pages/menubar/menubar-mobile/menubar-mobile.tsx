import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

@Component({
  tag: "menubar-mobile",
  styleUrl: "menubar-mobile.scss",
  shadow: false,
  scoped: true,
})
export class MenubarMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() command = "none";

  private readonly items: MenuItem[] = [
    {
      label: "File",
      icon: "text:▤",
      items: [
        { label: "New" },
        { label: "Open" },
        { label: "Save" },
        { separator: true },
        { label: "Export", items: [{ label: "PDF" }, { label: "PNG" }] },
      ],
    },
    {
      label: "Edit",
      icon: "text:✎",
      items: [{ label: "Undo" }, { label: "Redo" }, { label: "Paste", disabled: true }],
    },
    {
      label: "View",
      icon: "text:◉",
      items: [{ label: "Zoom in" }, { label: "Zoom out" }],
    },
    { label: "Help", icon: "text:?" },
  ];

  code: any = {
    basic: `<any-menubar header="Menu" device-mode="mobile"></any-menubar>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <header class="menubar-mobile__bar">
    <strong>Editor</strong>
    <any-menubar id="editor-menubar" header="Editor menu" device-mode="mobile"></any-menubar>
  </header>
  <p>Last command: <span id="editor-command">none</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A menu button and a bottom sheet on phones and tablets, a bar elsewhere.
setDeviceMode("auto");

const menubar = document.getElementById("editor-menubar");
const command = document.getElementById("editor-command");

menubar.items = [
  {
    label: "File",
    icon: "text:▤",
    items: [
      { label: "New" },
      { label: "Open" },
      { label: "Save" },
      { separator: true },
      { label: "Export", items: [{ label: "PDF" }, { label: "PNG" }] },
    ],
  },
  {
    label: "Edit",
    icon: "text:✎",
    items: [{ label: "Undo" }, { label: "Redo" }, { label: "Paste", disabled: true }],
  },
  { label: "View", icon: "text:◉", items: [{ label: "Zoom in" }, { label: "Zoom out" }] },
  { label: "Help", icon: "text:?" },
];

menubar.addEventListener("aOnItemSelect", (event) => {
  command.textContent = event.detail.item.label;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              On a phone the menubar collapses behind a menu button. The button
              opens the items in the shared bottom sheet, titled with{" "}
              <code>header</code>, where submenus open in place with a back item
              (the mobile Menu). Selecting a command closes the sheet; a swipe
              down, the close button, the backdrop and Escape close it too, and
              the next opening starts at the root items.
            </p>
          </app-docsectiontext>
          <div class="full-card menubar-mobile">
            <header class="menubar-mobile__bar">
              <strong>Editor</strong>
              <any-menubar
                items={this.items}
                header="Editor menu"
                deviceMode="mobile"
                onAOnItemSelect={(event) => (this.command = event.detail.item.label)}
              ></any-menubar>
            </header>
            <p class="menubar-mobile__state">
              Last command: <strong>{this.command}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="menubar-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
