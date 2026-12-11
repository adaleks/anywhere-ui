import { Component, Host, State, h } from "@stencil/core";

@Component({
  tag: "dialog-positions",
  styleUrl: "dialog-positions.scss",
  shadow: false,
  scoped: true,
})
export class DialogPositions {
  @State() visible = false;
  @State() position: "top" | "center" | "bottom" = "center";

  public code: any = {
    basic: `<any-dialog header="Settings" [visible]="true"></any-dialog>`,
    html: `<any-dialog header="Position" [position]="position" [(visible)]="visible">
  <p>The dialog can sit at the top, center or bottom of the viewport.</p>
</any-dialog>`,
    javascript: `const dialog = document.querySelector("any-dialog");\ndialog.open();`,
  };

  private open(position: "top" | "center" | "bottom") {
    this.position = position;
    this.visible = true;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="positions" textTitle="Positions">
            <p>
              Use <code>position</code> to anchor the dialog at the top, center
              or bottom. Animation and focus behavior stay identical.
            </p>
          </app-docsectiontext>
          <div class="full-card dialog-positions">
            <div class="position-buttons">
              <any-button label="Top" onClick={() => this.open("top")}></any-button>
              <any-button
                label="Center"
                onClick={() => this.open("center")}
              ></any-button>
              <any-button
                label="Bottom"
                onClick={() => this.open("bottom")}
              ></any-button>
            </div>
          </div>
          <any-dialog
            header={`Position: ${this.position}`}
            position={this.position}
            visible={this.visible}
            onVisibleChange={(event) => (this.visible = event.detail)}
          >
            <p>The dialog can sit at the top, center or bottom of the viewport.</p>
            <div slot="footer" class="dialog-demo-footer">
              <any-button
                label="Close"
                onClick={() => (this.visible = false)}
              ></any-button>
            </div>
          </any-dialog>
          <app-code code={this.code} selector="dialog-positions"></app-code>
        </section>
      </Host>
    );
  }
}
