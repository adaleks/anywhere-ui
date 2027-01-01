import { Component, Host, Prop, State, h } from "@stencil/core";

const FILES = ["index.html", "styles.css", "app.js", "logo.svg", "README.md"];

const STATE_KEY = "anywhere-splitter-demo";

const percent = (sizes: number[]) => sizes.map((size) => `${Math.round(size)}%`).join(" / ");

@Component({
  tag: "splitter-demo",
  shadow: false,
  scoped: true,
})
export class SplitterDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  @State() state = "Drag a gutter, or focus it and press the arrow keys";
  @State() disabled = false;

  private saved: HTMLAnySplitterElement;

  private get code(): any {
    switch (this.textId) {
      case "vertical":
        return {
          basic: `<any-splitter layout="vertical" style="height: 18rem">
  <any-splitter-panel>Editor</any-splitter-panel>
  <any-splitter-panel size="30">Output</any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter id="editor" class="splitter-demo splitter-demo-tall" layout="vertical" gutter-size="8">
    <any-splitter-panel gutter-aria-label="Resize the editor">
      <p>The editor takes what the output leaves.</p>
    </any-splitter-panel>
    <any-splitter-panel size="30" min-size="15">
      <p>Build finished in 1.2 seconds.</p>
    </any-splitter-panel>
  </any-splitter>
  <p id="state" class="splitter-demo-state">Drag the gutter, or focus it and press Up and Down</p>
</div>`,
          javascript: `const splitter = document.getElementById("editor");
const state = document.getElementById("state");

splitter.addEventListener("aOnResizeEnd", (event) => {
  const [editor, output] = event.detail.sizes;
  state.textContent = "Editor " + Math.round(editor) + "%, output " + Math.round(output) + "%";
});`,
        };
      case "limits":
        return {
          basic: `<any-splitter>
  <any-splitter-panel size="25" min-size="15">Folders</any-splitter-panel>
  <any-splitter-panel min-size="30">Messages</any-splitter-panel>
  <any-splitter-panel size="25" min-size="20">Contact</any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter id="mail" class="splitter-demo" step="10">
    <any-splitter-panel size="25" min-size="15"><p>Folders, at least 15%</p></any-splitter-panel>
    <any-splitter-panel min-size="30"><p>Messages, at least 30%</p></any-splitter-panel>
    <any-splitter-panel size="25" min-size="20"><p>Contact, at least 20%</p></any-splitter-panel>
  </any-splitter>
  <any-button id="lock" label="Lock the sizes" style-class="any-button-outlined"></any-button>
  <p id="state" class="splitter-demo-state">25% / 50% / 25%</p>
</div>`,
          javascript: `const splitter = document.getElementById("mail");
const lock = document.getElementById("lock");
const state = document.getElementById("state");

splitter.addEventListener("aOnResizeEnd", (event) => {
  state.textContent = event.detail.sizes.map((size) => Math.round(size) + "%").join(" / ");
});
lock.addEventListener("click", () => {
  splitter.disabled = !splitter.disabled;
  lock.label = splitter.disabled ? "Unlock the sizes" : "Lock the sizes";
});`,
        };
      case "nested":
        return {
          basic: `<any-splitter style="height: 18rem">
  <any-splitter-panel size="30">Files</any-splitter-panel>
  <any-splitter-panel>
    <any-splitter layout="vertical">
      <any-splitter-panel>Editor</any-splitter-panel>
      <any-splitter-panel size="35">Terminal</any-splitter-panel>
    </any-splitter>
  </any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter id="workspace" style="height: 18rem">
    <any-splitter-panel size="30" min-size="20" any-style="padding: 1rem"><p>Files</p></any-splitter-panel>
    <any-splitter-panel min-size="40">
      <any-splitter id="main" layout="vertical" style="--splitterPanelPadding: 1rem">
        <any-splitter-panel min-size="20"><p>Editor</p></any-splitter-panel>
        <any-splitter-panel size="35" min-size="20"><p>Terminal</p></any-splitter-panel>
      </any-splitter>
    </any-splitter-panel>
  </any-splitter>
  <p id="state" class="splitter-demo-state">Move either gutter</p>
</div>`,
          javascript: `const workspace = document.getElementById("workspace");
const state = document.getElementById("state");

// the events of the inner splitter bubble through the outer one: event.target tells them apart
workspace.addEventListener("aOnResizeEnd", (event) => {
  const name = event.target === workspace ? "Workspace" : "Editor and terminal";
  state.textContent = name + ": " + event.detail.sizes.map((size) => Math.round(size) + "%").join(" / ");
});`,
        };
      case "state":
        return {
          basic: `<any-splitter state-key="files">
  <any-splitter-panel size="30">Files</any-splitter-panel>
  <any-splitter-panel>Preview</any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter id="saved" class="splitter-demo" state-key="files" state-storage="session">
    <any-splitter-panel size="30" min-size="15"><p>Files</p></any-splitter-panel>
    <any-splitter-panel min-size="30"><p>Resize, then reload the page: the sizes are still there.</p></any-splitter-panel>
  </any-splitter>
  <any-button id="reset" label="Reset the sizes" style-class="any-button-outlined"></any-button>
  <p id="state" class="splitter-demo-state">Nothing saved yet</p>
</div>`,
          javascript: `const splitter = document.getElementById("saved");
const state = document.getElementById("state");

splitter.addEventListener("aOnResizeEnd", () => {
  state.textContent = "Saved: " + sessionStorage.getItem("files");
});
document.getElementById("reset").addEventListener("click", async () => {
  // back to the size of each panel; the saved sizes are forgotten
  await splitter.resetSizes();
  state.textContent = "Nothing saved yet";
});`,
        };
      case "tokens":
        return {
          basic: `<any-splitter style="--splitterBorder: 0; --splitterGutterBg: transparent">
  <any-splitter-panel>Left</any-splitter-panel>
  <any-splitter-panel>Right</any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter class="splitter-demo" gutter-size="1"
    style="--splitterGutterBg: var(--any-border); --splitterHandleColor: transparent">
    <any-splitter-panel><p>A hairline between the panels</p></any-splitter-panel>
    <any-splitter-panel><p>It is as easy to grab as a thicker one</p></any-splitter-panel>
  </any-splitter>
  <any-splitter class="splitter-demo" gutter-size="12"
    style="--splitterBg: color-mix(in srgb, var(--any-primary-500) 10%, var(--any-content-bg)); --splitterBorder: 0; --splitterGutterBg: var(--any-content-bg); --splitterRadius: 1rem">
    <any-splitter-panel><p>Two tinted areas</p></any-splitter-panel>
    <any-splitter-panel><p>with a gap that resizes them</p></any-splitter-panel>
  </any-splitter>
</div>`,
          javascript: `// Tokens are custom properties: set them on one splitter, a container's rule or :root's any-splitter.
const splitter = document.querySelector("any-splitter");
splitter.gutterSize = 1;
splitter.style.setProperty("--splitterGutterBg", "var(--any-border)");
splitter.style.setProperty("--splitterHandleColor", "transparent");`,
        };
      default:
        return {
          basic: `<any-splitter>
  <any-splitter-panel size="30">Files</any-splitter-panel>
  <any-splitter-panel>Preview</any-splitter-panel>
</any-splitter>`,
          html: `<div class="full-card splitter-demo-stack">
  <any-splitter id="files" class="splitter-demo">
    <any-splitter-panel size="30" gutter-aria-label="Resize the file list">
      <ul>
        <li>index.html</li>
        <li>styles.css</li>
        <li>app.js</li>
        <li>logo.svg</li>
        <li>README.md</li>
      </ul>
    </any-splitter-panel>
    <any-splitter-panel>
      <p>Choose how much room the file list gets. A panel whose content does not fit scrolls.</p>
    </any-splitter-panel>
  </any-splitter>
  <p id="state" class="splitter-demo-state">Drag a gutter, or focus it and press the arrow keys</p>
</div>`,
          javascript: `const splitter = document.getElementById("files");
const state = document.getElementById("state");
const show = (label, sizes) => {
  state.textContent = label + sizes.map((size) => Math.round(size) + "%").join(" / ");
};

splitter.addEventListener("aOnResizeStart", (event) => show("Resizing from ", event.detail.sizes));
splitter.addEventListener("aOnResizeEnd", (event) => show("Sizes: ", event.detail.sizes));`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "vertical":
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo splitter-demo-tall"
              layout="vertical"
              gutterSize={8}
              onAOnResizeEnd={(event) => {
                const [editor, output] = event.detail.sizes;
                this.state = `Editor ${Math.round(editor)}%, output ${Math.round(output)}%`;
              }}
            >
              <any-splitter-panel gutterAriaLabel="Resize the editor">
                <p>The editor takes what the output leaves.</p>
              </any-splitter-panel>
              <any-splitter-panel size={30} minSize={15}>
                <p>Build finished in 1.2 seconds.</p>
              </any-splitter-panel>
            </any-splitter>
            <p class="splitter-demo-state">{this.state}</p>
          </div>
        );
      case "limits":
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo"
              step={10}
              disabled={this.disabled}
              onAOnResizeEnd={(event) => (this.state = percent(event.detail.sizes))}
            >
              <any-splitter-panel size={25} minSize={15}>
                <p>Folders, at least 15%</p>
              </any-splitter-panel>
              <any-splitter-panel minSize={30}>
                <p>Messages, at least 30%</p>
              </any-splitter-panel>
              <any-splitter-panel size={25} minSize={20}>
                <p>Contact, at least 20%</p>
              </any-splitter-panel>
            </any-splitter>
            <any-button
              label={this.disabled ? "Unlock the sizes" : "Lock the sizes"}
              styleClass="any-button-outlined"
              onClick={() => (this.disabled = !this.disabled)}
            ></any-button>
            <p class="splitter-demo-state">{this.state}</p>
          </div>
        );
      case "nested":
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo-tall"
              onAOnResizeEnd={(event) => {
                const name = event.target === event.currentTarget ? "Workspace" : "Editor and terminal";
                this.state = `${name}: ${percent(event.detail.sizes)}`;
              }}
            >
              <any-splitter-panel size={30} minSize={20} anyStyle={{ padding: "1rem" }}>
                <p>Files</p>
              </any-splitter-panel>
              <any-splitter-panel minSize={40}>
                <any-splitter layout="vertical" style={{ "--splitterPanelPadding": "1rem" }}>
                  <any-splitter-panel minSize={20}>
                    <p>Editor</p>
                  </any-splitter-panel>
                  <any-splitter-panel size={35} minSize={20}>
                    <p>Terminal</p>
                  </any-splitter-panel>
                </any-splitter>
              </any-splitter-panel>
            </any-splitter>
            <p class="splitter-demo-state">{this.state}</p>
          </div>
        );
      case "state":
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo"
              ref={(element) => (this.saved = element)}
              stateKey={STATE_KEY}
              stateStorage="session"
              onAOnResizeEnd={(event) => (this.state = `Saved: ${JSON.stringify(event.detail.sizes)}`)}
            >
              <any-splitter-panel size={30} minSize={15}>
                <p>Files</p>
              </any-splitter-panel>
              <any-splitter-panel minSize={30}>
                <p>Resize, then reload the page: the sizes are still there.</p>
              </any-splitter-panel>
            </any-splitter>
            <any-button
              label="Reset the sizes"
              styleClass="any-button-outlined"
              onClick={async () => {
                await this.saved.resetSizes();
                this.state = "Nothing saved yet";
              }}
            ></any-button>
            <p class="splitter-demo-state">{this.state}</p>
          </div>
        );
      case "tokens":
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo"
              gutterSize={1}
              style={{ "--splitterGutterBg": "var(--any-border)", "--splitterHandleColor": "transparent" }}
            >
              <any-splitter-panel>
                <p>A hairline between the panels</p>
              </any-splitter-panel>
              <any-splitter-panel>
                <p>It is as easy to grab as a thicker one</p>
              </any-splitter-panel>
            </any-splitter>
            <any-splitter
              class="splitter-demo"
              gutterSize={12}
              style={{
                "--splitterBg": "color-mix(in srgb, var(--any-primary-500) 10%, var(--any-content-bg))",
                "--splitterBorder": "0",
                "--splitterGutterBg": "var(--any-content-bg)",
                "--splitterRadius": "1rem",
              }}
            >
              <any-splitter-panel>
                <p>Two tinted areas</p>
              </any-splitter-panel>
              <any-splitter-panel>
                <p>with a gap that resizes them</p>
              </any-splitter-panel>
            </any-splitter>
          </div>
        );
      default:
        return (
          <div class="full-card splitter-demo-stack">
            <any-splitter
              class="splitter-demo"
              onAOnResizeStart={(event) => (this.state = `Resizing from ${percent(event.detail.sizes)}`)}
              onAOnResizeEnd={(event) => (this.state = `Sizes: ${percent(event.detail.sizes)}`)}
            >
              <any-splitter-panel size={30} gutterAriaLabel="Resize the file list">
                <ul>
                  {FILES.map((file) => (
                    <li>{file}</li>
                  ))}
                </ul>
              </any-splitter-panel>
              <any-splitter-panel>
                <p>Choose how much room the file list gets. A panel whose content does not fit scrolls.</p>
              </any-splitter-panel>
            </any-splitter>
            <p class="splitter-demo-state">{this.state}</p>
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
          <app-code code={this.code} selector="any-splitter"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "vertical":
        return (
          <p>
            <code>layout="vertical"</code> puts the panels one below the other. They divide the height of the element, so
            give it one; without it the splitter is 16rem high. <code>gutterSize</code> is the thickness of the gutter in
            pixels.
          </p>
        );
      case "limits":
        return (
          <p>
            <code>size</code> is a panel's start size and <code>minSize</code> the smallest one, in percent; panels
            without a size share the rest. A gutter moves only the two panels next to it, <code>step</code> percent at a
            time with the arrow keys, and <kbd>Home</kbd> and <kbd>End</kbd> go to its limits. <code>disabled</code> fixes
            the sizes.
          </p>
        );
      case "nested":
        return (
          <p>
            A splitter inside a panel fills it and leaves the border to the outer one. Its events bubble through the
            outer splitter, so a listener there compares <code>event.target</code>.
          </p>
        );
      case "state":
        return (
          <p>
            With <code>stateKey</code> the sizes are saved after every resize, in <code>localStorage</code> or, with{" "}
            <code>stateStorage="session"</code>, in <code>sessionStorage</code>, and restored on the next visit.{" "}
            <code>resetSizes()</code> forgets them and goes back to the start sizes.
          </p>
        );
      case "tokens":
        return (
          <p>
            <code>--splitterBg</code>, <code>--splitterColor</code>, <code>--splitterBorder</code>,{" "}
            <code>--splitterRadius</code>, <code>--splitterPanelPadding</code>, <code>--splitterDivider</code>,{" "}
            <code>--splitterGutterBg</code>, <code>--splitterGutterActiveBg</code>, <code>--splitterHandleColor</code> and{" "}
            <code>--splitterHandleActiveColor</code> change the look; they default to the seed tokens.
          </p>
        );
      default:
        return (
          <p>
            A splitter divides its width between <code>any-splitter-panel</code> children. Drag the gutter between two
            panels, or focus it and press <kbd>Left</kbd> and <kbd>Right</kbd>; <code>aOnResizeStart</code> and{" "}
            <code>aOnResizeEnd</code> report the sizes in percent.
          </p>
        );
    }
  }
}
