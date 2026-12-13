import { Component, Host, Prop, h } from "@stencil/core";

@Component({ tag: "accordion-multiple", shadow: false, scoped: true })
export class AccordionMultiple {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-accordion multiple><any-accordion-panel header="Header 1">Content 1</any-accordion-panel><any-accordion-panel header="Header 2">Content 2</any-accordion-panel></any-accordion>`,
    html: `<div class="full-card">
  <any-accordion multiple>
  <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
  <any-accordion-panel header="Header 2">Content for the second panel.</any-accordion-panel>
  <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
  </any-accordion>
</div>`,
    javascript: `const accordion = document.querySelector("any-accordion");
const panels = accordion.querySelectorAll("any-accordion-panel");

accordion.multiple = true;
panels[0].selected = true;
panels[2].selected = true;

accordion.addEventListener("aOnToggle", (event) => {
  console.log("open panels", [...panels].filter((panel) => panel.selected).length);
});`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Multiple panels can stay open at the same time.</p></app-docsectiontext>
          <div class="full-card">
            <any-accordion multiple>
              <any-accordion-panel header="Header 1">Content for the first panel.</any-accordion-panel>
              <any-accordion-panel header="Header 2">Content for the second panel.</any-accordion-panel>
              <any-accordion-panel header="Header 3">Content for the third panel.</any-accordion-panel>
            </any-accordion>
          </div>
          <app-code code={this.code} selector="accordion-multiple"></app-code>
        </section>
      </Host>
    );
  }
}
