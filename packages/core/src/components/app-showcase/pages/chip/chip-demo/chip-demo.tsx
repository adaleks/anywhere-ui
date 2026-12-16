import { Component, Host, Prop, State, h } from "@stencil/core";

const FRAMEWORKS = ["Angular", "React", "Vue", "Svelte", "Vanilla"];

/** A small initials avatar as an SVG data URI, so the demo needs no image files. */
const avatar = (initials: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${color}"/><text x="32" y="41" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">${initials}</text></svg>`
  )}`;

const PEOPLE = [
  { label: "Ada Lovelace", image: avatar("AL", "#7c3aed") },
  { label: "Grace Hopper", image: avatar("GH", "#0e7490") },
  { label: "Alan Turing", image: avatar("AT", "#b45309") },
];

@Component({
  tag: "chip-demo",
  shadow: false,
  scoped: true,
})
export class ChipDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selected: string[] = [...FRAMEWORKS];
  @State() lastRemoved = "none";

  private get code(): any {
    switch (this.textId) {
      case "icon":
        return {
          basic: `<any-chip label="Apple" icon="fa-brands:apple"></any-chip>`,
          html: `<div class="full-card chip-demo-row">
  <any-chip label="Apple" icon="fa-brands:apple"></any-chip>
  <any-chip label="Linux" icon="fa-brands:linux"></any-chip>
  <any-chip id="ada" label="Ada Lovelace"></any-chip>
  <any-chip id="grace" label="Grace Hopper"></any-chip>
</div>`,
          javascript: `// image takes any URL; the label names the chip, so imageAlt stays empty.
const avatar = (initials, color) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="\${color}"/><text x="32" y="41" font-family="Arial" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">\${initials}</text></svg>\`
  );
document.querySelector("#ada").image = avatar("AL", "#7c3aed");
document.querySelector("#grace").image = avatar("GH", "#0e7490");`,
        };
      case "removable":
        return {
          basic: `<any-chip label="Vue" removable></any-chip>`,
          html: `<div class="full-card chip-demo-stack">
  <div id="frameworks" class="chip-demo-row"></div>
  <any-button id="reset" label="Reset" style-class="any-button-secondary any-button-sm"></any-button>
  <p id="frameworks-state">Selected: Angular, React, Vue, Svelte, Vanilla</p>
</div>`,
          javascript: `const all = ["Angular", "React", "Vue", "Svelte", "Vanilla"];
let selected = [...all];
const list = document.querySelector("#frameworks");
const state = document.querySelector("#frameworks-state");

function render(removed) {
  list.replaceChildren(
    ...selected.map((label) => {
      const chip = document.createElement("any-chip");
      chip.label = label;
      chip.removable = true;
      // Remove with a click, or focus the × and press Enter, Space, Backspace or Delete.
      chip.addEventListener("aOnRemove", (event) => {
        event.preventDefault(); // the list re-renders instead of the chip hiding itself
        selected = selected.filter((item) => item !== event.detail.label);
        render(event.detail.label);
      });
      return chip;
    })
  );
  state.textContent = \`Selected: \${selected.join(", ") || "none"}\${removed ? \` (removed \${removed})\` : ""}\`;
}

document.querySelector("#reset").addEventListener("aOnClick", () => {
  selected = [...all];
  render();
});
render();`,
        };
      case "template":
        return {
          basic: `<any-chip><strong>3</strong>&nbsp;filters</any-chip>`,
          html: `<div class="full-card chip-demo-row">
  <any-chip removable remove-aria-label="Clear status filter">
    Status:&nbsp;<strong>Active</strong>
  </any-chip>
  <any-chip><strong>3</strong>&nbsp;filters</any-chip>
</div>`,
          javascript: `// Slotted content replaces the label; set removeAriaLabel so the remove
// button still has a clear name.
const chip = document.querySelector("any-chip[removable]");
chip.addEventListener("aOnRemove", (event) => {
  console.log("cleared", event.detail);
});`,
        };
      case "disabled":
        return {
          basic: `<any-chip label="Locked" removable disabled></any-chip>`,
          html: `<div class="full-card chip-demo-row">
  <any-chip label="Required" removable disabled></any-chip>
  <any-chip label="Optional" removable></any-chip>
</div>`,
          javascript: `// A disabled chip ignores clicks and keys and its remove button leaves the tab order.
const locked = document.querySelector("any-chip[disabled]");
locked.addEventListener("aOnRemove", () => console.log("not emitted while disabled"));
document.querySelector("any-chip:not([disabled])").addEventListener("aOnRemove", (event) => {
  console.log("removed", event.detail.label);
});`,
        };
      default:
        return {
          basic: `<any-chip label="Angular"></any-chip>`,
          html: `<div class="full-card chip-demo-row">
  <any-chip label="Angular"></any-chip>
  <any-chip label="React"></any-chip>
  <any-chip label="Vue"></any-chip>
</div>`,
          javascript: `const chip = document.querySelector("any-chip");
chip.label = "Angular";`,
        };
    }
  }

  private describe() {
    switch (this.textId) {
      case "icon":
        return (
          <p>
            <code>icon</code> shows an Iconify icon before the label and <code>image</code> shows a
            round image such as an avatar; <code>imageAlt</code> stays empty by default because the
            label already names the chip.
          </p>
        );
      case "removable":
        return (
          <p>
            <code>removable</code> adds a remove button named "Remove &lt;label&gt;". A click or
            Enter, Space, Backspace or Delete on it emits <code>aOnRemove</code>; call{" "}
            <code>preventDefault()</code> when your list re-renders, otherwise the chip hides
            itself.
          </p>
        );
      case "template":
        return (
          <p>
            Content placed inside the chip replaces <code>label</code>.{" "}
            <code>removeAriaLabel</code> keeps the remove button named when there is no label.
          </p>
        );
      case "disabled":
        return (
          <p>
            A <code>disabled</code> chip cannot be removed: clicks and keys are ignored and its
            remove button leaves the tab order.
          </p>
        );
      default:
        return (
          <p>
            Chip shows a compact value such as a selected item, a person or an applied filter. MultiSelect
            uses chips with <code>display="chip"</code>.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "icon":
        return (
          <div class="chip-demo-row">
            <any-chip label="Apple" icon="fa-brands:apple"></any-chip>
            <any-chip label="Linux" icon="fa-brands:linux"></any-chip>
            {PEOPLE.slice(0, 2).map((person) => (
              <any-chip label={person.label} image={person.image}></any-chip>
            ))}
          </div>
        );
      case "removable":
        return [
          <div class="chip-demo-row">
            {this.selected.map((label) => (
              <any-chip
                key={label}
                label={label}
                removable
                onAOnRemove={(event) => {
                  event.preventDefault();
                  this.selected = this.selected.filter((item) => item !== event.detail.label);
                  this.lastRemoved = event.detail.label;
                }}
              ></any-chip>
            ))}
          </div>,
          <any-button
            label="Reset"
            styleClass="any-button-secondary any-button-sm"
            disabled={this.selected.length === FRAMEWORKS.length}
            onAOnClick={() => {
              this.selected = [...FRAMEWORKS];
              this.lastRemoved = "none";
            }}
          ></any-button>,
          <p class="select-button-demo-state">
            Selected: {this.selected.join(", ") || "none"} (last removed: {this.lastRemoved})
          </p>,
        ];
      case "template":
        return (
          <div class="chip-demo-row">
            <any-chip removable removeAriaLabel="Clear status filter" onAOnRemove={(event) => event.preventDefault()}>
              Status:&nbsp;<strong>Active</strong>
            </any-chip>
            <any-chip>
              <strong>3</strong>&nbsp;filters
            </any-chip>
          </div>
        );
      case "disabled":
        return (
          <div class="chip-demo-row">
            <any-chip label="Required" removable disabled></any-chip>
            <any-chip label="Optional" removable onAOnRemove={(event) => event.preventDefault()}></any-chip>
          </div>
        );
      default:
        return (
          <div class="chip-demo-row">
            <any-chip label="Angular"></any-chip>
            <any-chip label="React"></any-chip>
            <any-chip label="Vue"></any-chip>
          </div>
        );
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          <div class="full-card chip-demo-stack">{this.renderDemo()}</div>
          <app-code code={this.code} selector="any-chip"></app-code>
        </section>
      </Host>
    );
  }
}
