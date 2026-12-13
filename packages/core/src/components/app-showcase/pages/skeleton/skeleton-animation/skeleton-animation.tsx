import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "skeleton-animation", shadow: false, scoped: true })
export class SkeletonAnimation {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-skeleton animation="wave"></any-skeleton>`,
    html: `<any-skeleton animation="wave"></any-skeleton>`,
    javascript: `const skeleton = document.querySelector("any-skeleton");
skeleton.width = "12rem";
skeleton.height = "1rem";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Shimmer and wave animations, pulse, plus a static variant.</p></app-docsectiontext>
          <div class="full-card"><div class="flex flex-column gap-3"><any-skeleton animation="shimmer"></any-skeleton><any-skeleton animation="wave"></any-skeleton><any-skeleton animation="pulse"></any-skeleton><any-skeleton animation="none"></any-skeleton></div></div>
          <app-code code={this.code} selector="skeleton-animation"></app-code>
        </section>
      </Host>
    );
  }
}