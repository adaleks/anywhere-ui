import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "splitter-mobile",
  styleUrl: "splitter-mobile.scss",
  shadow: false,
  scoped: true,
})
export class SplitterMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-splitter device-mode="mobile" mobile-layout="split">
  <any-splitter-panel size="40">Files</any-splitter-panel>
  <any-splitter-panel>Preview</any-splitter-panel>
</any-splitter>`,

    html: `<div class="full-card splitter-mobile">
  <any-splitter device-mode="mobile">
    <any-splitter-panel size="40"><p>Files</p></any-splitter-panel>
    <any-splitter-panel><p>Preview</p></any-splitter-panel>
  </any-splitter>
  <any-splitter device-mode="mobile" mobile-layout="split">
    <any-splitter-panel size="40"><p>Files</p></any-splitter-panel>
    <any-splitter-panel><p>Preview</p></any-splitter-panel>
  </any-splitter>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// On phones and tablets panels that are side by side stack below each other;
// mobileLayout = "split" keeps them next to each other with a gutter a finger can grab.
setDeviceMode("auto");

const splitter = document.querySelector("any-splitter");
splitter.mobileLayout = "split";
splitter.addEventListener("aOnResizeEnd", (event) => console.log(event.detail.sizes));`,
  };

  private splitter(mobileLayout: "stack" | "split") {
    return (
      <any-splitter deviceMode="mobile" mobileLayout={mobileLayout}>
        <any-splitter-panel size={40} minSize={20}>
          <p>Files</p>
        </any-splitter-panel>
        <any-splitter-panel minSize={20}>
          <p>Preview</p>
        </any-splitter-panel>
      </any-splitter>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode panels that are side by side stack below each other at their own height, because a phone
              has no width to divide. <code>mobileLayout="split"</code> keeps them next to each other: the gutter is at
              least 12px thick, reaches the 44px touch target and follows the finger instead of scrolling the page. A
              vertical splitter keeps its gutters in mobile mode.
            </p>
          </app-docsectiontext>
          <div class="full-card splitter-mobile">
            <figure class="splitter-mobile__item">
              {this.splitter("stack")}
              <figcaption>mobileLayout="stack"</figcaption>
            </figure>
            <figure class="splitter-mobile__item">
              {this.splitter("split")}
              <figcaption>mobileLayout="split"</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="splitter-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
