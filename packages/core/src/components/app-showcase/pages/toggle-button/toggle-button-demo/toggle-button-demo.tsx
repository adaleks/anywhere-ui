import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "toggle-button-demo",
  shadow: false,
  scoped: true,
})
export class ToggleButtonDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() checked = false;
  @State() subscribed = true;
  @State() muted = false;
  @State() sizes: Record<string, boolean> = { small: true, normal: false, large: true };

  private get code(): any {
    if (this.textId === "icons") {
      return {
        basic: `<any-toggle-button checked-icon="fa-solid:bell" unchecked-icon="fa-solid:bell-slash"></any-toggle-button>`,
        html: `<div class="full-card select-button-demo-stack">
  <any-toggle-button id="subscribe" checked checked-label="Subscribed" unchecked-label="Subscribe"
    checked-icon="fa-solid:check" unchecked-icon="fa-solid:plus"></any-toggle-button>
  <any-toggle-button id="mute" checked-label="" unchecked-label="" aria-label="Mute"
    checked-icon="fa-solid:volume-mute" unchecked-icon="fa-solid:volume-up"></any-toggle-button>
  <p id="icons-state">Subscribed: yes, muted: no</p>
</div>`,
        javascript: `const subscribe = document.querySelector("#subscribe");
const mute = document.querySelector("#mute");
const state = document.querySelector("#icons-state");
// iconPos moves the icon after the label.
subscribe.iconPos = "left";
const render = () => {
  state.textContent =
    \`Subscribed: \${subscribe.checked ? "yes" : "no"}, muted: \${mute.checked ? "yes" : "no"}\`;
};
subscribe.addEventListener("valueChange", render);
mute.addEventListener("valueChange", render);`,
      };
    }
    if (this.textId === "sizes") {
      return {
        basic: `<any-toggle-button size="small"></any-toggle-button>`,
        html: `<div class="full-card toggle-button-demo-row">
  <any-toggle-button size="small" checked checked-label="Small" unchecked-label="Small"></any-toggle-button>
  <any-toggle-button checked-label="Normal" unchecked-label="Normal"></any-toggle-button>
  <any-toggle-button size="large" checked checked-label="Large" unchecked-label="Large"></any-toggle-button>
</div>
<p id="sizes-state">On: small, large</p>`,
        javascript: `const state = document.querySelector("#sizes-state");
const toggles = [...document.querySelectorAll(".toggle-button-demo-row any-toggle-button")];
const render = () => {
  const on = toggles.filter((toggle) => toggle.checked).map((toggle) => toggle.size || "normal");
  state.textContent = "On: " + (on.join(", ") || "none");
};
toggles.forEach((toggle) => toggle.addEventListener("valueChange", render));`,
      };
    }
    if (this.textId === "disabled") {
      return {
        basic: `<any-toggle-button disabled></any-toggle-button>`,
        html: `<div class="full-card toggle-button-demo-row">
  <any-toggle-button disabled checked checked-label="Disabled on" unchecked-label="Disabled off"></any-toggle-button>
  <any-toggle-button readonly checked checked-label="Read-only on" unchecked-label="Read-only off"></any-toggle-button>
</div>`,
        javascript: `const [disabled, readonly] = document.querySelectorAll(".toggle-button-demo-row any-toggle-button");
// Disabled: no focus, clicks, keys or setFocus(). Read-only: focusable, but the state is fixed.
disabled.disabled = true;
readonly.readonly = true;
readonly.addEventListener("valueChange", () => console.log("never emitted while read-only"));`,
      };
    }
    return {
      basic: `<any-toggle-button></any-toggle-button>`,
      html: `<div class="full-card">
  <any-toggle-button id="newsletter" checked-label="On" unchecked-label="Off" aria-label="Newsletter"></any-toggle-button>
  <p id="toggle-state">Checked: false</p>
</div>`,
      javascript: `const toggle = document.querySelector("#newsletter");
const state = document.querySelector("#toggle-state");
toggle.addEventListener("valueChange", (event) => {
  state.textContent = "Checked: " + event.detail.checked;
});`,
    };
  }

  private describe() {
    switch (this.textId) {
      case "icons":
        return (
          <p>
            <code>checkedIcon</code> and <code>uncheckedIcon</code> take Iconify names and{" "}
            <code>iconPos</code> places them before or after the label. With empty labels the
            button shows the icon only, so give it an <code>ariaLabel</code>.
          </p>
        );
      case "sizes":
        return (
          <p>
            <code>size</code> is <code>small</code>, <code>normal</code> (default) or{" "}
            <code>large</code>. Colors come from the <code>--toggleButton*</code> custom
            properties, which default to the theme's input and primary tokens.
          </p>
        );
      case "disabled":
        return (
          <p>
            <code>disabled</code> blocks focus, clicks, the keyboard and <code>setFocus()</code>.{" "}
            <code>readonly</code> keeps the button focusable while the state stays fixed.
          </p>
        );
      default:
        return (
          <p>
            ToggleButton is a button with an on and an off state. <code>checked</code> holds the
            state, <code>checkedLabel</code> and <code>uncheckedLabel</code> change the text, and
            the button exposes <code>aria-pressed</code>. Every click emits{" "}
            <code>valueChange</code>.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "icons":
        return [
          <any-toggle-button
            checked={this.subscribed}
            checkedLabel="Subscribed"
            uncheckedLabel="Subscribe"
            checkedIcon="fa-solid:check"
            uncheckedIcon="fa-solid:plus"
            onValueChange={(event) => (this.subscribed = event.detail.checked)}
          ></any-toggle-button>,
          <any-toggle-button
            checked={this.muted}
            checkedLabel=""
            uncheckedLabel=""
            ariaLabel="Mute"
            checkedIcon="fa-solid:volume-mute"
            uncheckedIcon="fa-solid:volume-up"
            onValueChange={(event) => (this.muted = event.detail.checked)}
          ></any-toggle-button>,
          <p class="select-button-demo-state">
            Subscribed: {this.subscribed ? "yes" : "no"}, muted: {this.muted ? "yes" : "no"}
          </p>,
        ];
      case "sizes": {
        const on = Object.keys(this.sizes).filter((size) => this.sizes[size]);
        return [
          <div class="toggle-button-demo-row">
            {(["small", "normal", "large"] as const).map((size) => (
              <any-toggle-button
                size={size}
                checked={this.sizes[size]}
                checkedLabel={size[0].toUpperCase() + size.slice(1)}
                uncheckedLabel={size[0].toUpperCase() + size.slice(1)}
                onValueChange={(event) =>
                  (this.sizes = { ...this.sizes, [size]: event.detail.checked })
                }
              ></any-toggle-button>
            ))}
          </div>,
          <p class="select-button-demo-state">On: {on.join(", ") || "none"}</p>,
        ];
      }
      case "disabled":
        return [
          <div class="toggle-button-demo-row">
            <any-toggle-button
              disabled
              checked
              checkedLabel="Disabled on"
              uncheckedLabel="Disabled off"
            ></any-toggle-button>
            <any-toggle-button
              readonly
              checked
              checkedLabel="Read-only on"
              uncheckedLabel="Read-only off"
            ></any-toggle-button>
          </div>,
          <p class="select-button-demo-state">Both stay on</p>,
        ];
      default:
        return [
          <any-toggle-button
            checked={this.checked}
            checkedLabel="On"
            uncheckedLabel="Off"
            ariaLabel="Newsletter"
            onValueChange={(event) => (this.checked = event.detail.checked)}
          ></any-toggle-button>,
          <p class="select-button-demo-state">Checked: {String(this.checked)}</p>,
        ];
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          <div class="full-card select-button-demo-stack">{this.renderDemo()}</div>
          <app-code code={this.code} selector="any-toggle-button"></app-code>
        </section>
      </Host>
    );
  }
}
