import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "skeleton-basic", shadow: false, scoped: true })
export class SkeletonBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-skeleton></any-skeleton>`,
    html: `<div class="full-card">
  <any-skeleton></any-skeleton>
</div>`,
    javascript: `const skeleton = document.querySelector("any-skeleton");
skeleton.animation = "shimmer";
skeleton.width = "100%";
skeleton.height = "1rem";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>A basic skeleton for loading text content.</p></app-docsectiontext>
          <div class="full-card"><any-skeleton></any-skeleton></div>
          <app-code code={this.code} selector="skeleton-basic"></app-code>
        </section>
      </Host>
    );
  }
}