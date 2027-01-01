import { Component, Host, Prop, State, h } from "@stencil/core";

const OVERFLOW_OPTIONS = [
  { label: "Wrap", value: "wrap" },
  { label: "Scroll", value: "scroll" },
];

const FILTERS = ["All", "Open", "Assigned", "Review", "Blocked", "Done", "Archived"];

@Component({
  tag: "toolbar-demo",
  shadow: false,
  scoped: true,
})
export class ToolbarDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** basic section: the last action */
  @State() action = "No action yet";

  /** groups section: how many steps can be undone */
  @State() edits = 3;
  @State() shared = false;

  /** keyboard section: the text styles and the control with the focus */
  @State() bold = true;
  @State() italic = false;
  @State() underline = false;
  @State() focused = "nothing";

  /** overflow section */
  @State() overflow: "wrap" | "scroll" = "wrap";
  @State() filter = "All";

  private get code(): any {
    switch (this.textId) {
      case "groups":
        return {
          basic: `<any-toolbar aria-label="Document">
  <any-button slot="start" label="Undo"></any-button>
  <span slot="center">Quarterly report</span>
  <any-button slot="end" label="Share"></any-button>
</any-toolbar>`,
          html: `<div class="full-card toolbar-demo-stack">
  <any-toolbar aria-label="Document">
    <any-button slot="start" id="undo" label="Undo" icon="fa-solid:undo" style-class="any-button-text"></any-button>
    <any-button slot="start" id="redo" label="Redo" icon="fa-solid:redo" style-class="any-button-text" disabled></any-button>
    <span slot="center" class="toolbar-demo-title">Quarterly report</span>
    <any-button slot="end" id="share" label="Share" icon="fa-solid:share-alt"></any-button>
  </any-toolbar>
  <p id="state" class="toolbar-demo-state">3 edits to undo</p>
</div>`,
          javascript: `const undo = document.getElementById("undo");
const redo = document.getElementById("redo");
const state = document.getElementById("state");
const total = 3;
let edits = total;

const update = () => {
  undo.disabled = edits === 0;
  redo.disabled = edits === total;
  state.textContent = edits === 0 ? "Nothing to undo" : edits + " edits to undo";
};
undo.addEventListener("click", () => {
  edits -= 1;
  update();
});
redo.addEventListener("click", () => {
  edits += 1;
  update();
});
document.getElementById("share").addEventListener("click", () => {
  state.textContent += " · Share link copied";
});
update();`,
        };
      case "keyboard":
        return {
          basic: `<any-toolbar aria-label="Text style">
  <any-toggle-button checked-label="Bold" unchecked-label="Bold"></any-toggle-button>
  <any-toggle-button checked-label="Italic" unchecked-label="Italic"></any-toggle-button>
  <any-input-text slot="end" placeholder="Find"></any-input-text>
</any-toolbar>`,
          html: `<div class="full-card toolbar-demo-stack">
  <any-toolbar id="style" aria-label="Text style">
    <any-toggle-button id="bold" checked checked-label="Bold" unchecked-label="Bold"></any-toggle-button>
    <any-toggle-button id="italic" checked-label="Italic" unchecked-label="Italic"></any-toggle-button>
    <any-toggle-button id="underline" checked-label="Underline" unchecked-label="Underline"></any-toggle-button>
    <any-toggle-button checked-label="Strikethrough" unchecked-label="Strikethrough" disabled></any-toggle-button>
    <any-input-text slot="end" id="find" placeholder="Find in text"></any-input-text>
  </any-toolbar>
  <p id="sample" class="toolbar-demo-sample">The quick brown fox jumps over the lazy dog.</p>
  <p id="state" class="toolbar-demo-state">Focus: nothing</p>
</div>`,
          javascript: `const toolbar = document.getElementById("style");
const sample = document.getElementById("sample");
const state = document.getElementById("state");
const styles = {
  bold: ["fontWeight", "700", "400"],
  italic: ["fontStyle", "italic", "normal"],
  underline: ["textDecoration", "underline", "none"],
};

for (const [id, [property, on, off]] of Object.entries(styles)) {
  const toggle = document.getElementById(id);
  const apply = (checked) => (sample.style[property] = checked ? on : off);
  apply(toggle.checked);
  toggle.addEventListener("valueChange", (event) => apply(event.detail.checked));
}

// Left and Right move between the controls; the text field keeps its own arrow keys.
toolbar.addEventListener("focusin", (event) => {
  const control = event.target;
  state.textContent = "Focus: " + (control.checkedLabel || control.placeholder || control.tagName.toLowerCase());
});`,
        };
      case "overflow":
        return {
          basic: `<any-toolbar overflow="scroll" aria-label="Filters">
  <any-button label="All"></any-button>
  <any-button label="Open"></any-button>
  <any-button label="Assigned"></any-button>
  <any-button label="Review"></any-button>
</any-toolbar>`,
          html: `<div class="full-card toolbar-demo-stack">
  <any-select-button id="mode" aria-label="Overflow" allow-empty="false"></any-select-button>
  <div class="toolbar-demo-narrow">
    <any-toolbar id="filters" aria-label="Filters"></any-toolbar>
  </div>
  <p id="state" class="toolbar-demo-state">overflow="wrap", filter: All</p>
</div>`,
          javascript: `const filters = ["All", "Open", "Assigned", "Review", "Blocked", "Done", "Archived"];
const toolbar = document.getElementById("filters");
const mode = document.getElementById("mode");
const state = document.getElementById("state");
let selected = "All";

const render = () => {
  toolbar.replaceChildren(
    ...filters.map((filter) => {
      const button = document.createElement("any-button");
      button.label = filter;
      button.styleClass = filter === selected ? undefined : "any-button-outlined";
      button.addEventListener("click", () => {
        selected = filter;
        render();
      });
      return button;
    }),
  );
  state.textContent = 'overflow="' + toolbar.overflow + '", filter: ' + selected;
};

mode.options = [
  { label: "Wrap", value: "wrap" },
  { label: "Scroll", value: "scroll" },
];
mode.value = "wrap";
mode.addEventListener("valueChange", (event) => {
  // wrap moves the buttons onto more rows; scroll keeps one row that scrolls inside the toolbar
  toolbar.overflow = event.detail.value;
  render();
});
render();`,
        };
      case "tokens":
        return {
          basic: `<any-toolbar style="--toolbarBg: transparent; --toolbarBorder: 0">
  <any-button label="New"></any-button>
</any-toolbar>`,
          html: `<div class="full-card toolbar-demo-stack">
  <any-toolbar aria-label="Flat" style="--toolbarBg: transparent; --toolbarBorder: 0; --toolbarPadding: 0">
    <any-button label="New" style-class="any-button-text"></any-button>
    <any-button label="Open" style-class="any-button-text"></any-button>
  </any-toolbar>
  <any-toolbar aria-label="Highlighted"
    style="--toolbarBg: var(--any-highlight-bg); --toolbarColor: var(--any-highlight-text); --toolbarBorder: 0; --toolbarRadius: 2rem; --toolbarPadding: 0.5rem 1rem">
    <span>3 rows selected</span>
    <any-button slot="end" label="Delete" style-class="any-button-danger"></any-button>
  </any-toolbar>
</div>`,
          javascript: `// Tokens are custom properties: set them on one toolbar, a container or :root.
const toolbar = document.querySelector("any-toolbar");
toolbar.style.setProperty("--toolbarBg", "transparent");
toolbar.style.setProperty("--toolbarBorder", "0");
toolbar.style.setProperty("--toolbarGap", "1rem");`,
        };
      default:
        return {
          basic: `<any-toolbar aria-label="Files">
  <any-button slot="start" label="New"></any-button>
  <any-button slot="end" label="Settings"></any-button>
</any-toolbar>`,
          html: `<div class="full-card toolbar-demo-stack">
  <any-toolbar aria-label="Files">
    <any-button slot="start" label="New" icon="fa-solid:plus"></any-button>
    <any-button slot="start" label="Open" icon="fa-solid:folder-open" style-class="any-button-outlined"></any-button>
    <any-button slot="start" label="Save" icon="fa-solid:save" style-class="any-button-outlined"></any-button>
    <any-button slot="end" label="Settings" icon="fa-solid:cog" style-class="any-button-secondary any-button-text"></any-button>
  </any-toolbar>
  <p id="state" class="toolbar-demo-state">No action yet</p>
</div>`,
          javascript: `const toolbar = document.querySelector("any-toolbar");
const state = document.getElementById("state");

// one listener for every button in the toolbar
toolbar.addEventListener("click", (event) => {
  const button = event.target.closest("any-button");
  if (button) state.textContent = button.label + " clicked";
});`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "groups":
        return (
          <div class="full-card toolbar-demo-stack">
            <any-toolbar ariaLabel="Document">
              <any-button
                slot="start"
                label="Undo"
                icon="fa-solid:undo"
                styleClass="any-button-text"
                disabled={this.edits === 0}
                onClick={() => (this.edits = Math.max(0, this.edits - 1))}
              ></any-button>
              <any-button
                slot="start"
                label="Redo"
                icon="fa-solid:redo"
                styleClass="any-button-text"
                disabled={this.edits === 3}
                onClick={() => (this.edits = Math.min(3, this.edits + 1))}
              ></any-button>
              <span slot="center" class="toolbar-demo-title">
                Quarterly report
              </span>
              <any-button
                slot="end"
                label="Share"
                icon="fa-solid:share-alt"
                onClick={() => (this.shared = true)}
              ></any-button>
            </any-toolbar>
            <p class="toolbar-demo-state">
              {this.edits === 0 ? "Nothing to undo" : `${this.edits} edits to undo`}
              {this.shared ? " · Share link copied" : ""}
            </p>
          </div>
        );
      case "keyboard":
        return (
          <div class="full-card toolbar-demo-stack">
            <any-toolbar
              ariaLabel="Text style"
              onFocusin={(event: FocusEvent) => {
                const control = event.target as any;
                this.focused = control.checkedLabel || control.placeholder || control.tagName.toLowerCase();
              }}
            >
              <any-toggle-button
                checked={this.bold}
                checkedLabel="Bold"
                uncheckedLabel="Bold"
                onValueChange={(event: CustomEvent<{ checked: boolean }>) => (this.bold = event.detail.checked)}
              ></any-toggle-button>
              <any-toggle-button
                checked={this.italic}
                checkedLabel="Italic"
                uncheckedLabel="Italic"
                onValueChange={(event: CustomEvent<{ checked: boolean }>) => (this.italic = event.detail.checked)}
              ></any-toggle-button>
              <any-toggle-button
                checked={this.underline}
                checkedLabel="Underline"
                uncheckedLabel="Underline"
                onValueChange={(event: CustomEvent<{ checked: boolean }>) => (this.underline = event.detail.checked)}
              ></any-toggle-button>
              <any-toggle-button checkedLabel="Strikethrough" uncheckedLabel="Strikethrough" disabled></any-toggle-button>
              <any-input-text slot="end" placeholder="Find in text"></any-input-text>
            </any-toolbar>
            <p
              class={{
                "toolbar-demo-sample": true,
                "toolbar-demo-bold": this.bold,
                "toolbar-demo-italic": this.italic,
                "toolbar-demo-underline": this.underline,
              }}
            >
              The quick brown fox jumps over the lazy dog.
            </p>
            <p class="toolbar-demo-state">Focus: {this.focused}</p>
          </div>
        );
      case "overflow":
        return (
          <div class="full-card toolbar-demo-stack">
            <any-select-button
              ariaLabel="Overflow"
              options={OVERFLOW_OPTIONS}
              value={this.overflow}
              allowEmpty={false}
              onValueChange={(event: CustomEvent<{ value: "wrap" | "scroll" }>) => (this.overflow = event.detail.value)}
            ></any-select-button>
            <div class="toolbar-demo-narrow">
              <any-toolbar ariaLabel="Filters" overflow={this.overflow}>
                {FILTERS.map((filter) => (
                  <any-button
                    label={filter}
                    styleClass={filter === this.filter ? undefined : "any-button-outlined"}
                    onClick={() => (this.filter = filter)}
                  ></any-button>
                ))}
              </any-toolbar>
            </div>
            <p class="toolbar-demo-state">
              overflow="{this.overflow}", filter: {this.filter}
            </p>
          </div>
        );
      case "tokens":
        return (
          <div class="full-card toolbar-demo-stack">
            <any-toolbar
              ariaLabel="Flat"
              anyStyle={{ "--toolbarBg": "transparent", "--toolbarBorder": "0", "--toolbarPadding": "0" }}
            >
              <any-button label="New" styleClass="any-button-text"></any-button>
              <any-button label="Open" styleClass="any-button-text"></any-button>
            </any-toolbar>
            <any-toolbar
              ariaLabel="Highlighted"
              anyStyle={{
                "--toolbarBg": "var(--any-highlight-bg)",
                "--toolbarColor": "var(--any-highlight-text)",
                "--toolbarBorder": "0",
                "--toolbarRadius": "2rem",
                "--toolbarPadding": "0.5rem 1rem",
              }}
            >
              <span>3 rows selected</span>
              <any-button slot="end" label="Delete" styleClass="any-button-danger"></any-button>
            </any-toolbar>
          </div>
        );
      default:
        return (
          <div class="full-card toolbar-demo-stack">
            <any-toolbar
              ariaLabel="Files"
              onClick={(event: MouseEvent) => {
                const button = (event.target as HTMLElement).closest("any-button") as HTMLAnyButtonElement;
                if (button) this.action = `${button.label} clicked`;
              }}
            >
              <any-button slot="start" label="New" icon="fa-solid:plus"></any-button>
              <any-button slot="start" label="Open" icon="fa-solid:folder-open" styleClass="any-button-outlined"></any-button>
              <any-button slot="start" label="Save" icon="fa-solid:save" styleClass="any-button-outlined"></any-button>
              <any-button
                slot="end"
                label="Settings"
                icon="fa-solid:cog"
                styleClass="any-button-secondary any-button-text"
              ></any-button>
            </any-toolbar>
            <p class="toolbar-demo-state">{this.action}</p>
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
          {this.renderDemo()}
          <app-code code={this.code} selector="any-toolbar"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "groups":
        return (
          <p>
            The <code>start</code>, <code>center</code> and <code>end</code> slots put controls in three groups. With a
            center group the start and end groups share the room equally, so the center sits in the middle; a group
            without content is left out.
          </p>
        );
      case "keyboard":
        return (
          <p>
            Every control keeps its Tab stop, and <kbd>Left</kbd>, <kbd>Right</kbd>, <kbd>Home</kbd> and{" "}
            <kbd>End</kbd> also move between the toolbar's controls, wrapping at the ends and skipping the disabled
            Strikethrough. The text field keeps its own arrow keys for the caret.
          </p>
        );
      case "overflow":
        return (
          <p>
            A toolbar never makes the page scroll sideways. With <code>overflow="wrap"</code> (the default) the
            controls move onto more rows; <code>overflow="scroll"</code> keeps one row that scrolls inside the
            toolbar, and the focus scrolls the control it moves to into view.
          </p>
        );
      case "tokens":
        return (
          <p>
            <code>--toolbarBg</code>, <code>--toolbarColor</code>, <code>--toolbarBorder</code>,{" "}
            <code>--toolbarRadius</code>, <code>--toolbarPadding</code> and <code>--toolbarGap</code> change the
            look; they default to the seed tokens, so a toolbar follows the theme in light and dark.
          </p>
        );
      default:
        return (
          <p>
            A toolbar is a bar of actions with <code>role="toolbar"</code>, named by <code>ariaLabel</code>. Controls
            go in the <code>start</code> and <code>end</code> slots; content without a slot joins the start group.
          </p>
        );
    }
  }
}
