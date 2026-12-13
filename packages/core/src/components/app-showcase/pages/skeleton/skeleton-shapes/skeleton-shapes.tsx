import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "skeleton-shapes", shadow: false, scoped: true })
export class SkeletonShapes {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-skeleton shape="circle" width="3rem"></any-skeleton>`,
    html: `<div class="full-card">
  <any-skeleton shape="circle" width="3rem"></any-skeleton>
</div>`,
    javascript: `const skeletons = document.querySelectorAll("any-skeleton");
skeletons[0].shape = "circle";
skeletons[0].width = "3rem";
skeletons[1].width = "12rem";
skeletons[2].shape = "text";
skeletons[2].width = "18rem";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Circle avatars, rectangles and text lines.</p></app-docsectiontext>
          <div class="full-card"><div class="flex flex-wrap gap-3"><any-skeleton shape="circle" width="3rem"></any-skeleton><any-skeleton width="12rem"></any-skeleton><any-skeleton shape="text" width="18rem"></any-skeleton></div></div>
          <app-code code={this.code} selector="skeleton-shapes"></app-code>
        </section>
      </Host>
    );
  }
}