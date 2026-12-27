import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "password-mobile",
  styleUrl: "password-mobile.scss",
  shadow: false,
  scoped: true,
})
export class PasswordMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value = "";

  code: any = {
    basic: `<any-password toggle-mask feedback device-mode="mobile"></any-password>`,

    html: `<form class="signup" device-mode="mobile">
  <label for="signup-password">Password</label>
  <any-password
    id="signup-password"
    name="password"
    toggle-mask
    feedback
    helper-text="At least 8 characters with a digit and upper case."
  ></any-password>
</form>
<p>Length: <span id="signup-password-length">0</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes and the inline strength on phones and tablets, the panel elsewhere.
setDeviceMode("auto");

const password = document.getElementById("signup-password");
const length = document.getElementById("signup-password-length");
password.addEventListener("valueChange", (event) => {
  length.textContent = String(event.detail.length);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the field and the show/hide button reach the 44px touch target and
              the field uses 16px text, which keeps iOS from zooming in. The strength shows inline
              under the field while it has the focus or a value, instead of a floating panel that
              the on-screen keyboard would cover. Set <code>deviceMode</code> on the field, on an
              ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__field">
                  <any-password
                    deviceMode={mode}
                    toggleMask
                    feedback
                    placeholder="Choose a password"
                    helperText="At least 8 characters with a digit and upper case."
                    value={this.value}
                    onValueChange={(event) => (this.value = event.detail ?? "")}
                  ></any-password>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Length: <strong>{this.value.length}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="password-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
