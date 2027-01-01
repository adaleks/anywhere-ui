import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "card-mobile",
  styleUrl: "card-mobile.scss",
  shadow: false,
  scoped: true,
})
export class CardMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-card header="Delivery" subtitle="Arrives Friday" device-mode="mobile">
  <p>Your order left the warehouse.</p>
</any-card>`,

    html: `<div class="full-card card-mobile">
  <any-card header="Delivery" subtitle="Arrives Friday" device-mode="desktop">
    <p>Your order left the warehouse and is on its way to Belgrade.</p>
    <any-button slot="footer" label="Track parcel"></any-button>
  </any-card>
  <any-card header="Delivery" subtitle="Arrives Friday" device-mode="mobile">
    <p>Your order left the warehouse and is on its way to Belgrade.</p>
    <any-button slot="footer" label="Track parcel"></any-button>
  </any-card>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Less padding and the larger mobile text on phones and tablets; the buttons in the
// footer follow the card into mobile mode and reach the touch target.
setDeviceMode("auto");

const card = document.querySelector("any-card");
console.log(card.getAttribute("data-any-device-mode"));`,
  };

  private card(mode: "desktop" | "mobile") {
    return (
      <any-card header="Delivery" subtitle="Arrives Friday" deviceMode={mode}>
        <p>Your order left the warehouse and is on its way to Belgrade.</p>
        <any-button slot="footer" label="Track parcel" icon="fa-solid:truck"></any-button>
      </any-card>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the card keeps more of a narrow screen for its content (1rem of padding instead of
              1.25rem), its text follows the 16px mobile font size, and the buttons in its footer follow it into
              mobile mode and reach the 44px touch target, in light and dark themes.
            </p>
          </app-docsectiontext>
          <div class="full-card card-mobile">
            <figure class="card-mobile__item">
              {this.card("desktop")}
              <figcaption>Desktop</figcaption>
            </figure>
            <figure class="card-mobile__item">
              {this.card("mobile")}
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="card-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
