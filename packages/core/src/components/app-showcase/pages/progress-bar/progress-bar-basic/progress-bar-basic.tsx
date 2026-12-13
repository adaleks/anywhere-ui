import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "progress-bar-basic", shadow: false, scoped: true })
export class ProgressBarBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-progress-bar value="65"></any-progress-bar>`,
    html: `<div class="full-card">
  <any-progress-bar value="65"></any-progress-bar>
</div>`,
    javascript: `const progress = document.querySelector("any-progress-bar");
progress.value = 65;
progress.max = 100;`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>A determinate progress bar with its value.</p></app-docsectiontext>
          <div class="full-card"><any-progress-bar value={65}></any-progress-bar></div>
          <app-code code={this.code} selector="progress-bar-basic"></app-code>
        </section>
      </Host>
    );
  }
}
