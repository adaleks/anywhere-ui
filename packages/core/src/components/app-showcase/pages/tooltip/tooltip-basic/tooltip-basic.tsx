import { Component, Host, h } from "@stencil/core";

@Component({
  tag: "tooltip-basic",
  styleUrl: "tooltip-basic.scss",
  shadow: false,
  scoped: true,
})
export class TooltipBasic {
  public code: any = {
    basic: `<any-tooltip content="Helpful text"><button>Hover me</button></any-tooltip>`,
    html: `<any-tooltip content="Save changes">
  <any-button label="Save"></any-button>
</any-tooltip>

<any-tooltip content="Delayed help" showDelay="600" hideDelay="200">
  <any-button label="Delayed"></any-button>
</any-tooltip>

<any-tooltip content="Disabled" disabled="true">
  <any-button label="Disabled tooltip"></any-button>
</any-tooltip>`,
    javascript: `const tooltip = document.querySelector("any-tooltip");

tooltip.open();
tooltip.close();`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Tooltips appear on hover or focus and hide on leave or Escape.
              Delays can be configured per tooltip; disabled tooltips remain
              inert.
            </p>
          </app-docsectiontext>
          <div class="full-card tooltip-row">
            <any-tooltip content="Save changes">
              <any-button label="Save"></any-button>
            </any-tooltip>
            <any-tooltip content="Delayed help" showDelay={600} hideDelay={200}>
              <any-button label="Delayed"></any-button>
            </any-tooltip>
            <any-tooltip content="Disabled" disabled={true}>
              <any-button label="Disabled tooltip"></any-button>
            </any-tooltip>
          </div>
          <app-code code={this.code} selector="tooltip-basic"></app-code>
        </section>
      </Host>
    );
  }
}
