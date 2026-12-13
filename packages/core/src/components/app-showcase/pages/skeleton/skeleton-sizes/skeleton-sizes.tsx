import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "skeleton-sizes", shadow: false, scoped: true })
export class SkeletonSizes {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-skeleton width="80%" height="2rem" border-radius="12px"></any-skeleton>`,
    html: `<div class="full-card">
  <any-skeleton width="80%" height="2rem" border-radius="12px"></any-skeleton>
</div>`,
    javascript: `const skeleton = document.querySelector("any-skeleton");
skeleton.width = "80%";
skeleton.height = "2rem";
skeleton.borderRadius = "12px";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Custom dimensions and border radius.</p></app-docsectiontext>
          <div class="full-card"><any-skeleton width="80%" height="2rem" borderRadius="12px"></any-skeleton></div>
          <app-code code={this.code} selector="skeleton-sizes"></app-code>
        </section>
      </Host>
    );
  }
}