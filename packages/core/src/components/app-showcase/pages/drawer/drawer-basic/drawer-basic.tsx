import { Component, Host, State, h } from "@stencil/core";

@Component({
  tag: "drawer-basic",
  styleUrl: "drawer-basic.scss",
  shadow: false,
  scoped: true,
})
export class DrawerBasic {
  @State() visible = false;
  @State() position: "left" | "right" = "right";

  public code: any = {
    basic: `<any-drawer header="Filters" [visible]="true"></any-drawer>`,
    html: `<any-drawer header="Filters" position="right" [(visible)]="visible">
  <p>Drawer content</p>
  <div slot="footer">
    <any-button label="Cancel" (aOnClick)="visible = false"></any-button>
    <any-button label="Apply" (aOnClick)="visible = false"></any-button>
  </div>
</any-drawer>

<any-button label="Open filters" (aOnClick)="visible = true"></any-button>`,
    javascript: `const drawer = document.querySelector("any-drawer");

drawer.visible = true;
drawer.addEventListener("visibleChange", (event) => {
  console.log("drawer visible:", event.detail);
});`,
  };

  private open(position: "left" | "right") {
    this.position = position;
    this.visible = true;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Drawer slides in from either side and shares the modal focus
              contract with Dialog.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="drawer-actions">
              <any-button
                label="Open right"
                onClick={() => this.open("right")}
              ></any-button>
              <any-button
                label="Open left"
                onClick={() => this.open("left")}
              ></any-button>
            </div>
            <any-drawer
              header="Filters"
              position={this.position}
              visible={this.visible}
              onVisibleChange={(event) => (this.visible = event.detail)}
            >
              <div class="drawer-demo-content">
                <p>Drawer content uses the same focus and dismissal behavior.</p>
                <div class="drawer-field">
                  <label class="drawer-field-label">Status</label>
                  <any-input-text value="Active"></any-input-text>
                </div>
              </div>
              <div slot="footer" class="drawer-demo-footer">
                <any-button
                  label="Cancel"
                  onClick={() => (this.visible = false)}
                ></any-button>
                <any-button
                  label="Apply"
                  onClick={() => (this.visible = false)}
                ></any-button>
              </div>
            </any-drawer>
          </div>
          <app-code code={this.code} selector="drawer-basic"></app-code>
        </section>
      </Host>
    );
  }
}
