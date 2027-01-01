import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "toolbar-mobile",
  styleUrl: "toolbar-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ToolbarMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-toolbar aria-label="Message" device-mode="mobile">
  <any-button slot="start" label="Reply"></any-button>
  <any-button slot="end" label="Delete"></any-button>
</any-toolbar>`,

    html: `<div class="full-card toolbar-mobile">
  <any-toolbar aria-label="Message" device-mode="desktop">
    <any-button slot="start" label="Reply" icon="fa-solid:reply"></any-button>
    <any-button slot="start" label="Forward" style-class="any-button-outlined"></any-button>
    <any-button slot="end" label="Delete" style-class="any-button-danger any-button-text"></any-button>
  </any-toolbar>
  <any-toolbar aria-label="Message" device-mode="mobile">
    <any-button slot="start" label="Reply" icon="fa-solid:reply"></any-button>
    <any-button slot="start" label="Forward" style-class="any-button-outlined"></any-button>
    <any-button slot="end" label="Delete" style-class="any-button-danger any-button-text"></any-button>
  </any-toolbar>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// On phones and tablets the buttons follow the toolbar into mobile mode and reach
// the touch target; the toolbar wraps (or scrolls) instead of widening the page.
setDeviceMode("auto");

const toolbar = document.querySelector("any-toolbar");
console.log(toolbar.getAttribute("data-any-device-mode"));`,
  };

  private toolbar(mode: "desktop" | "mobile") {
    return (
      <any-toolbar ariaLabel="Message" deviceMode={mode}>
        <any-button slot="start" label="Reply" icon="fa-solid:reply"></any-button>
        <any-button slot="start" label="Forward" styleClass="any-button-outlined"></any-button>
        <any-button slot="end" label="Delete" styleClass="any-button-danger any-button-text"></any-button>
      </any-toolbar>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the buttons in the toolbar follow it into mobile mode and reach the 44px touch target,
              with a little more room between them. On a narrow screen the groups wrap onto more rows (or scroll
              with <code>overflow="scroll"</code>), so the page never scrolls sideways, in light and dark themes.
            </p>
          </app-docsectiontext>
          <div class="full-card toolbar-mobile">
            <figure class="toolbar-mobile__item">
              {this.toolbar("desktop")}
              <figcaption>Desktop</figcaption>
            </figure>
            <figure class="toolbar-mobile__item">
              {this.toolbar("mobile")}
              <figcaption>Mobile</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="toolbar-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
