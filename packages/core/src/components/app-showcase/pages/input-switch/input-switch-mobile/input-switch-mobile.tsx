import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-switch-mobile",
  styleUrl: "input-switch-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputSwitchMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() wifi = true;

  code: any = {
    basic: `<any-input-switch device-mode="mobile"></any-input-switch>`,

    html: `<div class="setting" device-mode="mobile">
  <label id="wifi-label" for="wifi-input">Wi-Fi</label>
  <any-input-switch
    id="wifi"
    input-id="wifi-input"
    aria-labelled-by="wifi-label"
    checked="true"
  ></any-input-switch>
</div>
<p>Wi-Fi: <span id="wifi-value">on</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const wifi = document.getElementById("wifi");
const output = document.getElementById("wifi-value");
wifi.addEventListener("valueChange", (event) => {
  output.textContent = event.detail.checked ? "on" : "off";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the track grows to 52×32px with a 44px tall hit
              area around it, so the switch is easy to flip with a thumb. The
              keyboard, the disabled and invalid states and Pass Through work
              the same way. Set <code>deviceMode</code> on the switch, on an
              ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="switch-mobile__row" device-mode={mode}>
                  <label id={`wifi-label-${mode}`} htmlFor={`wifi-input-${mode}`}>
                    Wi-Fi
                  </label>
                  <any-input-switch
                    inputId={`wifi-input-${mode}`}
                    ariaLabelledBy={`wifi-label-${mode}`}
                    checked={this.wifi}
                    onValueChange={(event) => (this.wifi = !!event.detail?.checked)}
                  ></any-input-switch>
                </div>
                <div class="switch-mobile__row" device-mode={mode}>
                  <label
                    id={`roaming-label-${mode}`}
                    htmlFor={`roaming-input-${mode}`}
                  >
                    Roaming
                  </label>
                  <any-input-switch
                    inputId={`roaming-input-${mode}`}
                    ariaLabelledBy={`roaming-label-${mode}`}
                    disabled={true}
                  ></any-input-switch>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Wi-Fi: <strong>{this.wifi ? "on" : "off"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-switch-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
