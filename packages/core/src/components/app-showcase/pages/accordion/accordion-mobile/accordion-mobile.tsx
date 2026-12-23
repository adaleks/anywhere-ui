import { Component, Host, Prop, State, h } from "@stencil/core";

const PANELS = [
  {
    header: "Delivery",
    text: "Orders placed before 2 pm ship the same day; delivery takes 2–4 working days.",
  },
  {
    header: "Returns and refunds",
    text: "Return an unused item within 30 days; the refund reaches your card within 5 working days.",
  },
  {
    header: "Warranty",
    text: "Every product carries a two-year warranty that covers manufacturing faults.",
  },
  {
    header: "Payment methods",
    text: "Cards, PayPal and bank transfer; instalments are available above 300 €.",
  },
];

@Component({
  tag: "accordion-mobile",
  styleUrl: "accordion-mobile.scss",
  shadow: false,
  scoped: true,
})
export class AccordionMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() open = PANELS[0].header;

  code: any = {
    basic: `<any-accordion device-mode="mobile"></any-accordion>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-accordion id="faq" device-mode="mobile">
    <any-accordion-panel header="Delivery">Orders placed before 2 pm ship the same day…</any-accordion-panel>
    <any-accordion-panel header="Returns and refunds">Return an unused item within 30 days…</any-accordion-panel>
    <any-accordion-panel header="Warranty">Every product carries a two-year warranty…</any-accordion-panel>
    <any-accordion-panel header="Payment methods">Cards, PayPal and bank transfer…</any-accordion-panel>
  </any-accordion>
  <p>Open: <span id="faq-open">Delivery</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized headers on phones and tablets, compact headers elsewhere.
setDeviceMode("auto");

const accordion = document.getElementById("faq");
const output = document.getElementById("faq-open");

// activeIndex follows the toggled panel (-1 when every panel is closed)
accordion.addEventListener("aOnToggle", () => {
  requestAnimationFrame(() => {
    const panel = accordion.querySelectorAll("any-accordion-panel")[accordion.activeIndex];
    output.textContent = panel ? panel.header : "none";
  });
});`,
  };

  private accordion?: HTMLAnyAccordionElement;

  private readonly onToggle = () => {
    window.requestAnimationFrame(() => {
      this.open = PANELS[this.accordion?.activeIndex ?? -1]?.header ?? "none";
    });
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the headers and the toggle icon are touch-sized and
              show pressed feedback instead of a hover state, which a tap would
              leave behind. Panels open and close with a height animation that
              is turned off under reduced motion. Arrow Up/Down, Home and End
              move between the headers from a keyboard.
            </p>
          </app-docsectiontext>
          <div class="full-card accordion-mobile">
            <div class="accordion-mobile__card">
              <any-accordion
                ref={(element) => (this.accordion = element)}
                deviceMode="mobile"
              >
                {PANELS.map((panel) => (
                  <any-accordion-panel header={panel.header} onAOnToggle={this.onToggle}>
                    {panel.text}
                  </any-accordion-panel>
                ))}
              </any-accordion>
            </div>
            <p class="accordion-mobile__state">
              Open: <strong>{this.open}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="accordion-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
