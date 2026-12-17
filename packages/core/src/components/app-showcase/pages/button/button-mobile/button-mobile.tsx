import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "button-mobile",
  styleUrl: "button-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ButtonMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() lastTap = "none";

  code: any = {
    basic: `<any-button label="Save" icon="fa-solid:check" device-mode="mobile"></any-button>`,

    html: `<div class="actions" device-mode="mobile">
  <any-button label="Save" icon="fa-solid:check"></any-button>
  <any-button label="Cancel" style-class="any-button-outlined"></any-button>
  <any-button label="Delete" icon="fa-solid:trash" style-class="any-button-danger" loading="true"></any-button>
</div>
<p>Last tap: <span id="last-tap">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const lastTap = document.getElementById("last-tap");
document.querySelectorAll(".actions any-button").forEach((button) => {
  button.addEventListener("aOnClick", () => {
    // data-any-device-mode on the host is the resolved mode.
    lastTap.textContent = \`\${button.label} (\${button.dataset.anyDeviceMode})\`;
  });
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the button uses the touch sizes: at least a 44px
              touch target, 16px text and wider padding, whatever its size
              class. Set <code>deviceMode</code> on the button, on any ancestor
              (a <code>device-mode</code> attribute works on plain elements
              too) or globally; <code>auto</code> picks mobile on phones and
              tablets. The Mobile tab previews the page on a phone.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__row" device-mode={mode}>
                  <any-button
                    label="Save"
                    icon="fa-solid:check"
                    onAOnClick={() => (this.lastTap = `Save (${mode})`)}
                  ></any-button>
                  <any-button
                    label="Cancel"
                    styleClass="any-button-outlined"
                    onAOnClick={() => (this.lastTap = `Cancel (${mode})`)}
                  ></any-button>
                  <any-button
                    label="Delete"
                    icon="fa-solid:trash"
                    styleClass="any-button-danger"
                    loading={true}
                  ></any-button>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Last tap: <strong>{this.lastTap}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="button-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
