import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-number-mobile",
  styleUrl: "input-number-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputNumberMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() guests = 2;

  @State() price = 49.9;

  code: any = {
    basic: `<any-input-number value="2" show-buttons="true" device-mode="mobile"></any-input-number>`,

    html: `<form class="booking" device-mode="mobile">
  <any-input-number
    id="guests"
    label="Guests"
    float-label="true"
    value="2"
    min="1"
    max="10"
    max-fraction-digits="0"
    show-buttons="true"
  ></any-input-number>
  <any-input-number
    id="price"
    label="Price"
    float-label="true"
    value="49.9"
    mode="currency"
    currency="EUR"
    show-buttons="true"
    button-layout="horizontal"
  ></any-input-number>
</form>
<p>Guests: <span id="guests-value">2</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const guests = document.getElementById("guests");
const output = document.getElementById("guests-value");
guests.addEventListener("valueChange", (event) => {
  // detail is { originalEvent, value }
  output.textContent = event.detail.value ?? "empty";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the field uses 16px text and the touch padding, and
              every spinner button reaches the 44px touch target; stacked
              buttons sit side by side, because two half-height buttons are too
              small to tap. On touch devices the field opens the numeric
              keyboard (<code>decimal</code> when the format allows fraction
              digits, <code>numeric</code> otherwise).
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__field">
                  <any-input-number
                    deviceMode={mode}
                    label="Guests"
                    floatLabel={true}
                    value={this.guests}
                    min={1}
                    max={10}
                    maxFractionDigits={0}
                    showButtons={true}
                    onValueChange={(event) => (this.guests = event.detail?.value)}
                  ></any-input-number>
                </div>
                <div class="device-compare__field">
                  <any-input-number
                    deviceMode={mode}
                    label="Price"
                    floatLabel={true}
                    value={this.price}
                    mode="currency"
                    currency="EUR"
                    locale="en-US"
                    showButtons={true}
                    buttonLayout="horizontal"
                    onValueChange={(event) => (this.price = event.detail?.value)}
                  ></any-input-number>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Guests: <strong>{this.guests ?? "empty"}</strong> · Price:{" "}
              <strong>{this.price ?? "empty"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-number-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
