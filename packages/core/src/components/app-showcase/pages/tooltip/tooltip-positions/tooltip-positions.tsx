import { Component, Host, h } from "@stencil/core";

@Component({
  tag: "tooltip-positions",
  styleUrl: "tooltip-positions.scss",
  shadow: false,
  scoped: true,
})
export class TooltipPositions {
  public code: any = {
    basic: `<any-tooltip content="Helpful text"><button>Hover me</button></any-tooltip>`,
    html: `<any-tooltip content="Top" position="top"><any-button label="Top"></any-button></any-tooltip>
<any-tooltip content="Bottom" position="bottom"><any-button label="Bottom"></any-button></any-tooltip>
<any-tooltip content="Left" position="left"><any-button label="Left"></any-button></any-tooltip>
<any-tooltip content="Right" position="right"><any-button label="Right"></any-button></any-tooltip>`,
    javascript: `const tooltip = document.querySelector("any-tooltip");\ntooltip.open();\ntooltip.close();`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="positions" textTitle="Positions">
            <p>
              Tooltips can be placed on all four sides. The overlay flips
              automatically when there is not enough room.
            </p>
          </app-docsectiontext>
          <div class="full-card tooltip-grid">
            <any-tooltip content="Top" position="top">
              <any-button label="Top"></any-button>
            </any-tooltip>
            <any-tooltip content="Bottom" position="bottom">
              <any-button label="Bottom"></any-button>
            </any-tooltip>
            <any-tooltip content="Left" position="left">
              <any-button label="Left"></any-button>
            </any-tooltip>
            <any-tooltip content="Right" position="right">
              <any-button label="Right"></any-button>
            </any-tooltip>
          </div>
          <app-code code={this.code} selector="tooltip-positions"></app-code>
        </section>
      </Host>
    );
  }
}
