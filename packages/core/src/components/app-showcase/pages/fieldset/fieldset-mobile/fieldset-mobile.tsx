import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "fieldset-mobile",
  styleUrl: "fieldset-mobile.scss",
  shadow: false,
  scoped: true,
})
export class FieldsetMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-fieldset legend="Contact" toggleable device-mode="mobile"></any-fieldset>`,

    html: `<div class="full-card fieldset-mobile">
  <any-fieldset legend="Contact" toggleable device-mode="desktop">
    <any-input-text label="Email" placeholder="you@example.com"></any-input-text>
  </any-fieldset>
  <any-fieldset legend="Contact" toggleable device-mode="mobile">
    <any-input-text label="Email" placeholder="you@example.com"></any-input-text>
  </any-fieldset>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A touch-sized legend button on phones and tablets; the inputs inside follow the fieldset.
setDeviceMode("auto");

const fieldset = document.querySelector("any-fieldset");
console.log(fieldset.getAttribute("data-any-device-mode"));`,
  };

  private fieldset(mode: "desktop" | "mobile") {
    return (
      <any-fieldset legend="Contact" toggleable deviceMode={mode}>
        <any-input-text label="Email" placeholder="you@example.com"></any-input-text>
      </any-fieldset>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the legend button reaches the 44px touch target with pressed feedback, the content keeps
              more of a narrow screen, and the inputs inside follow the fieldset into mobile mode, in light and dark
              themes.
            </p>
          </app-docsectiontext>
          <div class="full-card fieldset-mobile">
            <figure class="fieldset-mobile__item">
              {this.fieldset("desktop")}
              <figcaption>Desktop</figcaption>
            </figure>
            <figure class="fieldset-mobile__item">
              {this.fieldset("mobile")}
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="fieldset-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
