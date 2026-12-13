import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "progress-bar-custom", shadow: false, scoped: true })
export class ProgressBarCustom {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-progress-bar value="3" max="8" unit=" of 8"></any-progress-bar>`,
    html: `<div class="full-card">
  <any-progress-bar value="3" max="8" unit=" of 8"></any-progress-bar>
</div>`,
    javascript: `const progress = document.querySelector("any-progress-bar");
progress.value = 3;
progress.max = 8;
progress.unit = " of 8";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Custom max and unit.</p></app-docsectiontext>
          <div class="full-card"><any-progress-bar value={3} max={8} unit=" of 8"></any-progress-bar></div>
          <app-code code={this.code} selector="progress-bar-custom"></app-code>
        </section>
      </Host>
    );
  }
}
