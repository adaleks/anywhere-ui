import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-otp-mobile",
  styleUrl: "input-otp-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputOtpMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string = null;

  code: any = {
    basic: `<any-input-otp length="6" integer-only device-mode="mobile"></any-input-otp>`,

    html: `<form class="verify" device-mode="mobile">
  <label for="sms-code">Code from the text message</label>
  <any-input-otp
    id="sms-code"
    name="code"
    length="6"
    integer-only
    helper-text="The code expires in 10 minutes."
  ></any-input-otp>
</form>
<p>Value: <span id="sms-code-value">empty</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Larger cells on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const code = document.getElementById("sms-code");
const value = document.getElementById("sms-code-value");
code.addEventListener("valueChange", (event) => {
  value.textContent = event.detail ?? "empty";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the cells are 3rem, above the 44px touch target. <code>integerOnly</code> opens the number
              pad and the first cell's <code>autocomplete="one-time-code"</code> lets the phone offer the code from a
              text message, which fills every cell at once. Set <code>deviceMode</code> on the field, on an ancestor or
              globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">{mode === "mobile" ? "Mobile" : "Desktop"}</span>
                <div class="device-compare__field">
                  <any-input-otp
                    deviceMode={mode}
                    length={6}
                    integerOnly
                    helperText="The code expires in 10 minutes."
                    pt={{ root: { "aria-label": `Code from the text message (${mode})` } }}
                    value={this.value}
                    onValueChange={(event: CustomEvent<string | null>) => (this.value = event.detail)}
                  ></any-input-otp>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Value: <strong>{this.value ?? "empty"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-otp-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
