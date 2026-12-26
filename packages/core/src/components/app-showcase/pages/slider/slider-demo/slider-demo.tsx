import { Component, Host, Prop, State, h } from "@stencil/core";

const percent = (value: number) => `${value}%`;
const money = (value: number) => `$${value}`;

@Component({
  tag: "slider-demo",
  shadow: false,
  scoped: true,
})
export class SliderDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() volume = 40;
  @State() price: number[] = [200, 600];
  @State() opacity = 0.6;
  @State() level = 30;
  @State() amount = 25;
  @State() lastEvent = "none";

  private get code(): any {
    switch (this.textId) {
      case "range":
        return {
          basic: `<any-slider range></any-slider>`,
          html: `<div class="full-card slider-demo-stack">
  <any-slider id="price" range min="0" max="1000" step="50" tooltip="active" aria-label="Price"></any-slider>
  <p id="price-state">Price: $200 – $600</p>
</div>`,
          javascript: `const slider = document.querySelector("#price");
const state = document.querySelector("#price-state");
slider.value = [200, 600];
slider.valueFormat = (value) => "$" + value;
// The handles cannot cross: dragging one past the other stops at its value.
slider.addEventListener("valueChange", (event) => {
  const [from, to] = event.detail.value;
  state.textContent = \`Price: $\${from} – $\${to}\`;
});`,
        };
      case "step":
        return {
          basic: `<any-slider min="0" max="1" step="0.1" show-ticks></any-slider>`,
          html: `<div class="full-card slider-demo-stack">
  <any-slider id="opacity" min="0" max="1" step="0.1" show-ticks tooltip="always" aria-label="Opacity"></any-slider>
  <p id="opacity-state">Opacity: 0.6</p>
</div>`,
          javascript: `const slider = document.querySelector("#opacity");
const state = document.querySelector("#opacity-state");
slider.value = 0.6;
// Decimal steps are rounded to the step precision, so 0.1 + 0.2 stays 0.3.
slider.addEventListener("valueChange", (event) => {
  state.textContent = "Opacity: " + event.detail.value;
});`,
        };
      case "vertical":
        return {
          basic: `<any-slider orientation="vertical"></any-slider>`,
          html: `<div class="full-card slider-demo-stack">
  <any-slider id="level" orientation="vertical" tooltip="active" aria-label="Level"
    style="--sliderVerticalHeight: 10rem"></any-slider>
  <p id="level-state">Level: 30%</p>
</div>`,
          javascript: `const slider = document.querySelector("#level");
const state = document.querySelector("#level-state");
slider.value = 30;
slider.valueFormat = (value) => value + "%";
// Up/Right increase and Down/Left decrease in both orientations.
slider.addEventListener("valueChange", (event) => {
  state.textContent = "Level: " + event.detail.value + "%";
});`,
        };
      case "input":
        return {
          basic: `<any-slider></any-slider>
<any-input-number></any-input-number>`,
          html: `<div class="full-card slider-demo-stack">
  <any-input-number id="amount-input" min="0" max="100" a-suffix=" %" a-title="Amount"></any-input-number>
  <any-slider id="amount" aria-label="Amount"></any-slider>
  <p id="amount-state">Amount: 25%, last event: none</p>
</div>`,
          javascript: `const slider = document.querySelector("#amount");
const input = document.querySelector("#amount-input");
const state = document.querySelector("#amount-state");
slider.value = 25;
input.value = 25;
slider.addEventListener("valueChange", (event) => {
  input.value = event.detail.value;
  state.textContent = \`Amount: \${event.detail.value}%, last event: valueChange\`;
});
// aOnSlideEnd fires once when a drag or a key press ends: a good moment to save.
slider.addEventListener("aOnSlideEnd", (event) => {
  state.textContent = \`Amount: \${event.detail.value}%, last event: aOnSlideEnd\`;
});
input.addEventListener("aOnInput", (event) => {
  slider.value = event.detail.value ?? 0;
});`,
        };
      case "disabled":
        return {
          basic: `<any-slider disabled></any-slider>`,
          html: `<div class="full-card slider-demo-stack">
  <any-slider id="disabled-slider" disabled aria-label="Disabled"></any-slider>
  <any-slider id="readonly-slider" readonly aria-label="Read-only"></any-slider>
</div>`,
          javascript: `document.querySelector("#disabled-slider").value = 60;
document.querySelector("#readonly-slider").value = 60;
// Disabled: no focus, dragging, clicks, keys or setFocus(). Read-only: focusable, value fixed.`,
        };
      default:
        return {
          basic: `<any-slider></any-slider>`,
          html: `<div class="full-card slider-demo-stack">
  <any-slider id="volume" aria-label="Volume"></any-slider>
  <p id="volume-state">Volume: 40</p>
</div>`,
          javascript: `const slider = document.querySelector("#volume");
const state = document.querySelector("#volume-state");
slider.value = 40;
slider.addEventListener("valueChange", (event) => {
  state.textContent = "Volume: " + event.detail.value;
});`,
        };
    }
  }

  private describe() {
    switch (this.textId) {
      case "range":
        return (
          <p>
            <code>range</code> adds a second handle and <code>value</code> becomes{" "}
            <code>[start, end]</code>; the handles cannot cross. <code>tooltip="active"</code>{" "}
            shows the value while a handle is focused or dragged, formatted by{" "}
            <code>valueFormat</code>, which also sets <code>aria-valuetext</code>.
          </p>
        );
      case "step":
        return (
          <p>
            <code>min</code>, <code>max</code> and <code>step</code> accept decimals and values
            are rounded to the step's precision. <code>showTicks</code> marks every step (up to 50)
            and <code>tooltip="always"</code> keeps the value visible.
          </p>
        );
      case "vertical":
        return (
          <p>
            <code>orientation="vertical"</code> stands the slider up; its height is the{" "}
            <code>--sliderVerticalHeight</code> custom property. The arrow keys follow the
            direction of the values in both orientations.
          </p>
        );
      case "input":
        return (
          <p>
            <code>valueChange</code> fires on every move, so an InputNumber can follow the
            slider live, while <code>aOnSlideEnd</code> fires once when a drag or a key press ends,
            a good moment to save. Typing in the input moves the slider.
          </p>
        );
      case "disabled":
        return (
          <p>
            <code>disabled</code> blocks focus, dragging, clicks, the keyboard and{" "}
            <code>setFocus()</code>. <code>readonly</code> keeps the handle focusable so the value
            can be read, but it cannot change.
          </p>
        );
      default:
        return (
          <p>
            Slider picks a number between <code>min</code> and <code>max</code> by dragging the
            handle, clicking the track or with the keyboard: arrows, PageUp/PageDown, Home and
            End. Each handle is a <code>role="slider"</code> with its current value.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "range":
        return [
          <any-slider
            range
            min={0}
            max={1000}
            step={50}
            tooltip="active"
            ariaLabel="Price"
            valueFormat={money}
            value={this.price}
            onValueChange={(event) => (this.price = event.detail.value as number[])}
          ></any-slider>,
          <p class="select-button-demo-state">
            Price: {money(this.price[0])} – {money(this.price[1])}
          </p>,
        ];
      case "step":
        return [
          <any-slider
            min={0}
            max={1}
            step={0.1}
            showTicks
            tooltip="always"
            ariaLabel="Opacity"
            value={this.opacity}
            onValueChange={(event) => (this.opacity = event.detail.value as number)}
          ></any-slider>,
          <p class="select-button-demo-state">Opacity: {this.opacity}</p>,
        ];
      case "vertical":
        return [
          <any-slider
            orientation="vertical"
            tooltip="active"
            ariaLabel="Level"
            valueFormat={percent}
            style={{ "--sliderVerticalHeight": "10rem" }}
            value={this.level}
            onValueChange={(event) => (this.level = event.detail.value as number)}
          ></any-slider>,
          <p class="select-button-demo-state">Level: {percent(this.level)}</p>,
        ];
      case "input":
        return [
          <any-input-number
            min={0}
            max={100}
            aSuffix=" %"
            aTitle="Amount"
            value={this.amount}
            onAOnInput={(event) => (this.amount = Number(event.detail.value ?? 0))}
          ></any-input-number>,
          <any-slider
            ariaLabel="Amount"
            value={this.amount}
            onValueChange={(event) => {
              this.amount = event.detail.value as number;
              this.lastEvent = "valueChange";
            }}
            onAOnSlideEnd={() => (this.lastEvent = "aOnSlideEnd")}
          ></any-slider>,
          <p class="select-button-demo-state">
            Amount: {this.amount}%, last event: {this.lastEvent}
          </p>,
        ];
      case "disabled":
        return [
          <any-slider disabled ariaLabel="Disabled" value={60}></any-slider>,
          <any-slider readonly ariaLabel="Read-only" value={60}></any-slider>,
          <p class="select-button-demo-state">Disabled and read-only: 60</p>,
        ];
      default:
        return [
          <any-slider
            ariaLabel="Volume"
            value={this.volume}
            onValueChange={(event) => (this.volume = event.detail.value as number)}
          ></any-slider>,
          <p class="select-button-demo-state">Volume: {this.volume}</p>,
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
          <div class="full-card slider-demo-stack">{this.renderDemo()}</div>
          <app-code code={this.code} selector="any-slider"></app-code>
        </section>
      </Host>
    );
  }
}
