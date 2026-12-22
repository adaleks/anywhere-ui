import { Component, Host, Prop, State, h } from "@stencil/core";
import type { MenuItem } from "../../../../../utils/menu-model";

const FILES = [
  { name: "Budget 2026.xlsx", size: "48 KB" },
  { name: "Roadmap.pdf", size: "1.2 MB" },
  { name: "Team notes.md", size: "6 KB" },
];

@Component({
  tag: "contextmenu-mobile",
  styleUrl: "contextmenu-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ContextMenuMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  /** The file the last press or focus landed on. */
  @State() file = FILES[0].name;

  /** Whether the action sheet is open (highlights its file). */
  @State() open = false;

  @State() action = "none";

  private readonly items: MenuItem[] = [
    { label: "Open", icon: "text:↗" },
    {
      label: "Share",
      icon: "text:⇪",
      items: [{ label: "Email" }, { label: "Copy link" }],
    },
    { label: "Rename", icon: "text:✎" },
    { label: "Move to archive", icon: "text:▣", disabled: true },
    { separator: true },
    { label: "Delete", icon: "text:✕" },
  ];

  code: any = {
    basic: `<any-contextmenu device-mode="mobile"><div>Press and hold</div></any-contextmenu>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-contextmenu id="file-actions" header="File actions" device-mode="mobile">
    <ul class="file-list">
      <li tabindex="0" data-file="Budget 2026.xlsx">Budget 2026.xlsx</li>
      <li tabindex="0" data-file="Roadmap.pdf">Roadmap.pdf</li>
      <li tabindex="0" data-file="Team notes.md">Team notes.md</li>
    </ul>
  </any-contextmenu>
  <p>Last action: <span id="file-action">none</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A long press opens an action sheet on phones and tablets, a right click
// opens the menu at the pointer elsewhere.
setDeviceMode("auto");

const contextmenu = document.getElementById("file-actions");
const output = document.getElementById("file-action");
let file = "Budget 2026.xlsx";

contextmenu.items = [
  { label: "Open", icon: "text:↗" },
  { label: "Share", icon: "text:⇪", items: [{ label: "Email" }, { label: "Copy link" }] },
  { label: "Rename", icon: "text:✎" },
  { label: "Move to archive", icon: "text:▣", disabled: true },
  { separator: true },
  { label: "Delete", icon: "text:✕" },
];

// remember which file the press (or the keyboard focus) is on
const remember = (event) => {
  const row = event.target.closest("[data-file]");
  if (row) file = row.dataset.file;
};
contextmenu.addEventListener("pointerdown", remember);
contextmenu.addEventListener("focusin", remember);

contextmenu.addEventListener("aOnItemSelect", (event) => {
  output.textContent = event.detail.item.label + " — " + file;
});`,
  };

  private readonly remember = (event: Event) => {
    const row = (event.target as HTMLElement)?.closest?.("[data-file]") as HTMLElement;
    if (row && !this.open) this.file = row.dataset.file;
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode there is no right click: pressing and holding the
              trigger opens its actions in a bottom sheet, titled by{" "}
              <code>header</code>. Submenus open in place with a back item, and
              swipe, the backdrop, the close button or Escape dismiss the sheet.
              The long press never activates the element under the finger, and
              Shift+F10 or the context menu key open the same sheet from a
              keyboard.
            </p>
          </app-docsectiontext>
          <div class="full-card contextmenu-mobile">
            <any-contextmenu
              items={this.items}
              header="File actions"
              deviceMode="mobile"
              onPointerDown={this.remember}
              onFocusin={this.remember}
              onAOnShow={() => (this.open = true)}
              onAOnHide={() => (this.open = false)}
              onAOnItemSelect={(event) =>
                (this.action = `${event.detail.item.label} — ${this.file}`)
              }
            >
              <ul class="contextmenu-mobile__list" aria-label="Files">
                {FILES.map((file) => (
                  <li
                    tabindex="0"
                    data-file={file.name}
                    class={{
                      "contextmenu-mobile__file": true,
                      "contextmenu-mobile__file--active":
                        this.open && this.file === file.name,
                    }}
                  >
                    <span class="contextmenu-mobile__icon" aria-hidden="true">
                      ▤
                    </span>
                    {file.name}
                    <span class="contextmenu-mobile__meta">{file.size}</span>
                  </li>
                ))}
              </ul>
            </any-contextmenu>
            <p class="contextmenu-mobile__state">
              Last action: <strong>{this.action}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="contextmenu-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
