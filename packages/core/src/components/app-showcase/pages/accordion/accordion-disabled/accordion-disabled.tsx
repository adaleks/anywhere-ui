import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "accordion-disabled", shadow: false, scoped: true })
export class AccordionDisabled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-accordion><any-accordion-panel header="Header 1">Content 1</any-accordion-panel><any-accordion-panel header="Locked" disabled>Disabled</any-accordion-panel></any-accordion>`,
    html: `<div class="full-card">
  <any-accordion>
  <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
  <any-accordion-panel header="Header 2">Content for the second panel.</any-accordion-panel>
  <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
  </any-accordion>
</div>`,
    javascript: `const accordion = document.querySelector("any-accordion");
const panels = accordion.querySelectorAll("any-accordion-panel");

panels[1].disabled = true;
accordion.activeIndex = 0;

accordion.addEventListener("aOnToggle", (event) => {
  console.log("toggled", event.detail.panel.header);
});`,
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
