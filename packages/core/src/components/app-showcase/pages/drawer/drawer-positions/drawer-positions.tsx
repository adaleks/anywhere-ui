import { Component, Host, State, h } from "@stencil/core";

@Component({
  tag: "drawer-positions",
  styleUrl: "drawer-positions.scss",
  shadow: false,
  scoped: true,
})
export class DrawerPositions {
  @State() visible = false;
  @State() position: "left" | "right" | "top" | "bottom" = "right";

  public code: any = {
    basic: `<any-drawer header="Filters" [visible]="true"></any-drawer>`,
    html: `<any-drawer header="Position" [position]="position" [(visible)]="visible">
  <p>Drawers slide in from any edge.</p>
</any-drawer>`,
    javascript: `const drawer = document.querySelector("any-drawer");\ndrawer.open();`,
  };

  private open(position: "left" | "right" | "top" | "bottom") {
    this.position = position;
    this.visible = true;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="positions" textTitle="Positions">
            <p>
              Drawers support all four viewport edges. Top and bottom drawers
              are useful for mobile sheets and command palettes.
            </p>
          </app-docsectiontext>
          <div class="full-card drawer-positions">
            <div class="position-buttons">
              <any-button label="Left" onClick={() => this.open("left")}></any-button>
              <any-button label="Right" onClick={() => this.open("right")}></any-button>
              <any-button label="Top" onClick={() => this.open("top")}></any-button>
              <any-button
                label="Bottom"
                onClick={() => this.open("bottom")}
              ></any-button>
            </div>
          </div>
          <any-drawer
            header={`Position: ${this.position}`}
            position={this.position}
            visible={this.visible}
            onVisibleChange={(event) => (this.visible = event.detail)}
          >
            <p>Drawers slide in from any edge.</p>
            <div slot="footer" class="drawer-demo-footer">
              <any-button
                label="Close"
                onClick={() => (this.visible = false)}
              ></any-button>
            </div>
          </any-drawer>
          <app-code code={this.code} selector="drawer-positions"></app-code>
        </section>
      </Host>
    );
  }
}
