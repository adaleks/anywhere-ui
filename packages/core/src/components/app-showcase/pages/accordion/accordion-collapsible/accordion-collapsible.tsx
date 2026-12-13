import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "accordion-collapsible", shadow: false, scoped: true })
export class AccordionCollapsible {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-accordion><any-accordion-panel header="Header 1">Content 1</any-accordion-panel></any-accordion>`,
    html: `<div class="full-card">
  <any-accordion>
  <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
  <any-accordion-panel header="Header 2">Content for the second panel.</any-accordion-panel>
  <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
  </any-accordion>
</div>`,
    javascript: `const accordion = document.querySelector("any-accordion");

accordion.addEventListener("aOnToggle", (event) => {
  console.log("active panel", event.detail.panel.header);
});
accordion.collapsible = true;
accordion.activeIndex = 1;`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>The open panel can be collapsed by clicking its header again.</p></app-docsectiontext>
          <div class="full-card">
            <any-accordion>
              <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
              <any-accordion-panel header="Header 2">Content for the second panel.</any-accordion-panel>
              <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
            </any-accordion>
          </div>
          <app-code code={this.code} selector="accordion-collapsible"></app-code>
        </section>
      </Host>
    );
  }
}
