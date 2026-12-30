import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-mask-mobile",
  styleUrl: "input-mask-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputMaskMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string = null;

  code: any = {
    basic: `<any-input-mask mask="(999) 999-9999" device-mode="mobile"></any-input-mask>`,

    html: `<form class="contact" device-mode="mobile">
  <label for="contact-phone">Phone</label>
  <any-input-mask
    id="contact-phone"
    name="phone"
    mask="(999) 999-9999"
    placeholder="(555) 123-4567"
    autocomplete="tel-national"
    helper-text="We call only about your order."
  ></any-input-mask>
</form>
<p>Value: <span id="contact-phone-value">empty</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes and 16px text on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const phone = document.getElementById("contact-phone");
const value = document.getElementById("contact-phone-value");
phone.addEventListener("valueChange", (event) => {
  value.textContent = event.detail ?? "empty";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the field reaches the 44px touch target and uses 16px text, which keeps iOS from zooming
              in. An all-digit mask opens the numeric keyboard, and the typing of a phone keyboard or an input method
              goes through the same rules as a desktop keyboard. Set <code>deviceMode</code> on the field, on an
              ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">{mode === "mobile" ? "Mobile" : "Desktop"}</span>
                <div class="device-compare__field">
                  <any-input-mask
                    deviceMode={mode}
                    mask="(999) 999-9999"
                    placeholder="(555) 123-4567"
                    autocomplete="tel-national"
                    helperText="We call only about your order."
                    pt={{ input: { "aria-label": `Phone (${mode})` } }}
                    value={this.value}
                    onValueChange={(event: CustomEvent<string | null>) => (this.value = event.detail)}
                  ></any-input-mask>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Value: <strong>{this.value ?? "empty"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-mask-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
