import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "accordion-disabled", shadow: false, scoped: true })
export class AccordionDisabled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-accordion><any-accordion-panel header="Header 1">Content 1</any-accordion-panel><any-accordion-panel header="Header 2" disabled>Content 2</any-accordion-panel></any-accordion>`,
    html: `<any-accordion>
  <any-accordion-panel header="Header 1">Content 1</any-accordion-panel>
  <any-accordion-panel header="Header 2" disabled>Content 2</any-accordion-panel>
</any-accordion>`,
    javascript: `const accordion = document.querySelector("any-accordion");
accordion.addEventListener("aOnToggle", (event) => console.log(event.detail));`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Disabled panels cannot be expanded.</p></app-docsectiontext>
          <div class="full-card">
            <any-accordion>
              <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
              <any-accordion-panel header="Header 2" disabled>Content for the second panel.</any-accordion-panel>
              <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
            </any-accordion>
          </div>
          <app-code code={this.code} selector="accordion-disabled"></app-code>
        </section>
      </Host>
    );
  }
}
