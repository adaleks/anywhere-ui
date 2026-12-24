import { Component, Host, Prop, State, h } from "@stencil/core";

const BOXES = [
  { id: "surface", label: "Surface", note: "text color" },
  { id: "accent", label: "Accent", note: "primary text" },
  { id: "brand", label: "Brand", note: "--rippleColor" },
];

@Component({
  tag: "ripple-effect-color",
  styleUrl: "ripple-effect-color.scss",
  shadow: false,
  scoped: true,
})
export class RippleEffectColor {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() pressed = "none";

  code: any = {
    basic: `<div class="ripple-box" style="--rippleColor: #22c55e">
  Brand
  <any-ripple-effect></any-ripple-effect>
</div>`,

    html: `<div class="ripple-color-demo">
  <div class="ripple-boxes">
    <!-- the ink follows the text color of its parent -->
    <div class="ripple-box" style="color: var(--text-color)">
      Surface
      <any-ripple-effect></any-ripple-effect>
    </div>
    <div class="ripple-box" style="color: var(--primary-color)">
      Accent
      <any-ripple-effect></any-ripple-effect>
    </div>
    <!-- --rippleColor sets it explicitly -->
    <div id="brand" class="ripple-box" style="--rippleColor: #22c55e">
      Brand
      <any-ripple-effect></any-ripple-effect>
    </div>
  </div>
  <any-button label="Text button" style-class="any-button-text"></any-button>
  <p>Pressed: <span id="pressed">none</span></p>
</div>`,

    javascript: `const pressed = document.getElementById("pressed");

// a theme can set the ink color once for a whole area
document.getElementById("brand").style.setProperty("--rippleColor", "#22c55e");

document.querySelectorAll(".ripple-box").forEach((box) => {
  box.addEventListener("pointerdown", () => (pressed.textContent = box.textContent.trim()));
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The ink takes the text color of the element it decorates, so it
              shows on light and dark surfaces alike: white on a filled button,
              the primary color on a text or outlined button and the text color
              on a list item. Set the <code>--rippleColor</code> custom property
              on the element (or any ancestor) to choose the color yourself.
            </p>
          </app-docsectiontext>
          <div class="ripple-effect-color">
            <div class="ripple-effect-color__boxes">
              {BOXES.map((box) => (
                <div
                  key={box.id}
                  class={`ripple-effect-color__box ripple-effect-color__box--${box.id}`}
                  onPointerDown={() => (this.pressed = box.label)}
                >
                  <strong>{box.label}</strong>
                  <small>{box.note}</small>
                  <any-ripple-effect></any-ripple-effect>
                </div>
              ))}
            </div>
            <any-button
              label="Text button"
              styleClass="any-button-text"
              onClick={() => (this.pressed = "Text button")}
            ></any-button>
            <p class="ripple-effect-color__state">
              Pressed: <span>{this.pressed}</span>
            </p>
          </div>
          <app-code code={this.code} selector="ripple-effect-color"></app-code>
        </section>
      </Host>
    );
  }
}
