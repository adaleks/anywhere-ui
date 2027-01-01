import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "panel-mobile",
  styleUrl: "panel-mobile.scss",
  shadow: false,
  scoped: true,
})
export class PanelMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-panel header="Filters" toggleable device-mode="mobile"></any-panel>`,

    html: `<div class="full-card panel-mobile">
  <any-panel header="Filters" toggleable device-mode="desktop">
    <p>Orders placed this month, shipped to Serbia.</p>
  </any-panel>
  <any-panel header="Filters" toggleable device-mode="mobile">
    <p>Orders placed this month, shipped to Serbia.</p>
  </any-panel>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A roomier header and a touch-sized toggle button on phones and tablets.
setDeviceMode("auto");

const panel = document.querySelector("any-panel");
console.log(panel.getAttribute("data-any-device-mode"));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the header is roomier and the toggle button reaches the 44px touch target, with pressed
              feedback instead of a hover state, in light and dark themes.
            </p>
          </app-docsectiontext>
          <div class="full-card panel-mobile">
            <figure class="panel-mobile__item">
              <any-panel header="Filters" toggleable deviceMode="desktop">
                <p>Orders placed this month, shipped to Serbia.</p>
              </any-panel>
              <figcaption>Desktop</figcaption>
            </figure>
            <figure class="panel-mobile__item">
              <any-panel header="Filters" toggleable deviceMode="mobile">
                <p>Orders placed this month, shipped to Serbia.</p>
              </any-panel>
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="panel-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
