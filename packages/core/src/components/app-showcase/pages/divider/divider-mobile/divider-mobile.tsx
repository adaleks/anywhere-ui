import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "divider-mobile",
  styleUrl: "divider-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DividerMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-divider align="center" device-mode="mobile"><span>Or continue with</span></any-divider>`,

    html: `<div class="full-card divider-mobile">
  <div class="divider-mobile__item">
    <any-divider align="center" device-mode="desktop"><span>Or continue with</span></any-divider>
  </div>
  <div class="divider-mobile__item">
    <any-divider align="center" device-mode="mobile"><span>Or continue with</span></any-divider>
  </div>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// More room and larger content on phones and tablets.
setDeviceMode("auto");

const divider = document.querySelector("any-divider");
console.log(divider.getAttribute("data-any-device-mode"));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the divider leaves 1.25rem instead of 1rem around it and its content is 15px instead of
              14px, next to the larger mobile text, in light and dark themes. <code>--dividerSpacing</code> set by the
              app wins in both modes.
            </p>
          </app-docsectiontext>
          <div class="full-card divider-mobile">
            <figure class="divider-mobile__item">
              <any-divider align="center" deviceMode="desktop">
                <span>Or continue with</span>
              </any-divider>
              <figcaption>Desktop</figcaption>
            </figure>
            <figure class="divider-mobile__item">
              <any-divider align="center" deviceMode="mobile">
                <span>Or continue with</span>
              </any-divider>
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="divider-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
