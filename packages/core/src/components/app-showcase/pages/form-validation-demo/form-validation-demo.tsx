import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "form-validation-demo",
  shadow: false,
  scoped: true,
})
export class FormValidationDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  private get route(): string {
    return window.location.hash.replace(/^#\/?/, "").split("/")[0] || "input-text";
  }

  private get tag(): string {
    return `any-${this.route}`;
  }

  private get demoCode(): any {
    const tag = this.tag;
    return {
      basic: `<${tag} invalid helper-text="This field is required"></${tag}>`,
      html: `<div class="full-card">
  <${tag} invalid helper-text="This field is required"></${tag}>
</div>`,
      javascript: `const field = document.querySelector("${tag}");
field.invalid = true;
field.helperText = "This field is required";`,
    };
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Use <code>invalid</code> together with <code>helperText</code> to
              show a validation message below the control. The message is wired
              through <code>aria-describedby</code> and the control receives
              <code>aria-invalid="true"</code>.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            {h(this.tag, {
              invalid: true,
              helperText: "This field is required",
            })}
          </div>
          <app-code
            code={this.demoCode}
            selector={this.tag}
          ></app-code>
        </section>
      </Host>
    );
  }
}
