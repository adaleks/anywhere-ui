import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;
const SIZES = ["Small", "Medium", "Large"];

@Component({
  tag: "radio-button-mobile",
  styleUrl: "radio-button-mobile.scss",
  shadow: false,
  scoped: true,
})
export class RadioButtonMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() size = "Medium";

  code: any = {
    basic: `<any-radio-group device-mode="mobile">
  <any-radio-button value="Small" label="Small"></any-radio-button>
</any-radio-group>`,

    html: `<any-radio-group id="size" name="size" value="Medium" device-mode="mobile">
  <any-radio-button value="Small" label="Small"></any-radio-button>
  <any-radio-button value="Medium" label="Medium"></any-radio-button>
  <any-radio-button value="Large" label="Large"></any-radio-button>
</any-radio-group>
<p>Size: <span id="size-value">Medium</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const group = document.getElementById("size");
const output = document.getElementById("size-value");
group.addEventListener("valueChange", (event) => {
  output.textContent = event.detail.value ?? "none";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode each radio button grows to 24px with a 44px hit
              area, and its label row reaches the touch target, so a tap on the
              circle or on the label selects it. A <code>deviceMode</code> on
              the radio group applies to all of its radio buttons; it also works
              on a single radio button, on any ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-radio-group
                  deviceMode={mode}
                  name={`size-${mode}`}
                  value={this.size}
                  onValueChange={(event) => {
                    if (event.detail?.value) this.size = event.detail.value;
                  }}
                >
                  {SIZES.map((size) => (
                    <any-radio-button value={size} label={size}></any-radio-button>
                  ))}
                  <any-radio-button
                    value="XL"
                    label="Extra large (sold out)"
                    disabled={true}
                  ></any-radio-button>
                </any-radio-group>
              </div>
            ))}
            <p class="device-compare__state">
              Size: <strong>{this.size}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="radio-button-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
