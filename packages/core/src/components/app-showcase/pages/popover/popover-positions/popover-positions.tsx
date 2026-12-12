import { Component, Host, h } from "@stencil/core";

@Component({
  tag: "popover-positions",
  styleUrl: "popover-positions.scss",
  shadow: false,
  scoped: true,
})
export class PopoverPositions {
  public code: any = {
    basic: `<any-popover><button slot="trigger">Open</button><p>Content</p></any-popover>`,
    html: `<any-popover position="top"><any-button slot="trigger" label="Top"></any-button><p>Top content</p></any-popover>
<any-popover position="right"><any-button slot="trigger" label="Right"></any-button><p>Right content</p></any-popover>
<any-popover position="bottom"><any-button slot="trigger" label="Bottom"></any-button><p>Bottom content</p></any-popover>
<any-popover position="left"><any-button slot="trigger" label="Left"></any-button><p>Left content</p></any-popover>`,
    javascript: `const popover = document.querySelector("any-popover");\npopover.show();`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="positions" textTitle="Positions">
            <p>
              Popovers accept any overlay placement. Open each trigger to see
              the arrow follow the anchored edge.
            </p>
          </app-docsectiontext>
          <div class="full-card popover-grid">
            <any-popover position="top">
              <any-button slot="trigger" label="Top"></any-button>
              <p>Top content</p>
            </any-popover>
            <any-popover position="right">
              <any-button slot="trigger" label="Right"></any-button>
              <p>Right content</p>
            </any-popover>
            <any-popover position="bottom">
              <any-button slot="trigger" label="Bottom"></any-button>
              <p>Bottom content</p>
            </any-popover>
            <any-popover position="left">
              <any-button slot="trigger" label="Left"></any-button>
              <p>Left content</p>
            </any-popover>
          </div>
          <app-code code={this.code} selector="popover-positions"></app-code>
        </section>
      </Host>
    );
  }
}
