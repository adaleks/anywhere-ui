import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "progress-bar-indeterminate", shadow: false, scoped: true })
export class ProgressBarIndeterminate {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-progress-bar mode="indeterminate"></any-progress-bar>`,
    html: `<div class="full-card">
  <any-progress-bar mode="indeterminate"></any-progress-bar>
</div>`,
    javascript: `const progress = document.querySelector("any-progress-bar");
progress.mode = "indeterminate";
progress.label = "Loading";`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>An indeterminate bar for unknown duration.</p></app-docsectiontext>
          <div class="full-card"><any-progress-bar mode="indeterminate"></any-progress-bar></div>
          <app-code code={this.code} selector="progress-bar-indeterminate"></app-code>
        </section>
      </Host>
    );
  }
}
