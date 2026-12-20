import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "slider-mobile",
  styleUrl: "slider-mobile.scss",
  shadow: false,
  scoped: true,
})
export class SliderMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() volume = 40;

  @State() price: number[] = [20, 80];

  private formatPrice = (value: number) => `€${value}`;

  code: any = {
    basic: `<any-slider value="40" aria-label="Volume" device-mode="mobile"></any-slider>`,

    html: `<div class="filters" device-mode="mobile">
  <any-slider id="volume" value="40" aria-label="Volume"></any-slider>
  <any-slider id="price" range="true" step="5" aria-label="Price"></any-slider>
  <p>Volume: <span id="volume-value">40</span> · Price: <span id="price-value">€20 – €80</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const volume = document.getElementById("volume");
const price = document.getElementById("price");
price.value = [20, 80];
price.valueFormat = (value) => \`€\${value}\`;

volume.addEventListener("valueChange", (event) => {
  document.getElementById("volume-value").textContent = event.detail.value;
});
price.addEventListener("valueChange", (event) => {
  const [from, to] = event.detail.value;
  document.getElementById("price-value").textContent = \`€\${from} – €\${to}\`;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the handle grows to 28px with a 44px hit area, the
              whole 44px tall row grabs the track (a tap jumps there) and a drag
              does not scroll the page. While a finger drags a handle, the value
              shows in a bubble above it, also when <code>tooltip</code> is{" "}
              <code>none</code>. Set <code>deviceMode</code> on the slider, on an
              ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__field slider-mobile__fields">
                  <any-slider
                    deviceMode={mode}
                    value={this.volume}
                    ariaLabel="Volume"
                    onValueChange={(event) => (this.volume = event.detail.value as number)}
                  ></any-slider>
                  <any-slider
                    deviceMode={mode}
                    range={true}
                    step={5}
                    value={this.price}
                    valueFormat={this.formatPrice}
                    ariaLabel="Price"
                    onValueChange={(event) => (this.price = event.detail.value as number[])}
                  ></any-slider>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Volume: <strong>{this.volume}</strong> · Price:{" "}
              <strong>
                €{this.price[0]} – €{this.price[1]}
              </strong>
            </p>
          </div>
          <app-code code={this.code} selector="slider-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
