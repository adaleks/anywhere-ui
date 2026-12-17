import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-text-mobile",
  styleUrl: "input-text-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputTextMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value = "";

  code: any = {
    basic: `<any-input-text label="Email" device-mode="mobile"></any-input-text>`,

    html: `<form class="profile" device-mode="mobile">
  <any-input-text
    id="email"
    label="Email"
    float-label="true"
    helper-text="We only use it to sign you in."
  ></any-input-text>
</form>
<p>Value: <span id="email-value">empty</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const email = document.getElementById("email");
const output = document.getElementById("email-value");
email.addEventListener("valueChange", (event) => {
  output.textContent = event.detail || "empty";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the field reaches the 44px touch target and uses
              16px text, which keeps iOS from zooming in when the field gets
              focus; the helper text grows a little. Labels, icons, the invalid
              state and Pass Through work the same way. Set{" "}
              <code>deviceMode</code> on the field, on an ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__field">
                  <any-input-text
                    deviceMode={mode}
                    label="Email"
                    floatLabel={true}
                    helperText="We only use it to sign you in."
                    value={this.value}
                    onValueChange={(event) => (this.value = event.detail ?? "")}
                  ></any-input-text>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Value: <strong>{this.value || "empty"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-text-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
