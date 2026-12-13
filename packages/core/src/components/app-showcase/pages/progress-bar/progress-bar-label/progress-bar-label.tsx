import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "progress-bar-label", shadow: false, scoped: true })
export class ProgressBarLabel {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-progress-bar value="40" label="Uploading"></any-progress-bar>`,
    html: `<div class="full-card">
  <any-progress-bar value="40" label="Uploading"></any-progress-bar>
</div>`,
    javascript: `const progress = document.querySelector("any-progress-bar");
progress.value = 40;
progress.label = "Uploading";
progress.showValue = true;`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>A labelled progress bar.</p></app-docsectiontext>
          <div class="full-card"><any-progress-bar value={40} label="Uploading"></any-progress-bar></div>
          <app-code code={this.code} selector="progress-bar-label"></app-code>
        </section>
      </Host>
    );
  }
}
