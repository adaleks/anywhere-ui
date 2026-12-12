import { Component, Host, State, h } from "@stencil/core";

@Component({
  tag: "dialog-basic",
  styleUrl: "dialog-basic.scss",
  shadow: false,
  scoped: true,
})
export class DialogBasic {
  @State() visible = false;

  public code: any = {
    basic: `<any-dialog header="Settings" [visible]="true"></any-dialog>`,
    html: `<any-dialog header="Edit profile" [(visible)]="visible">
  <div class="dialog-field">
                  <label class="dialog-field-label">Name</label>
                  <any-input-text value="Ada Lovelace"></any-input-text>
                </div>
  <p>Changes are saved when you close the dialog.</p>
  <div slot="footer">
    <any-button label="Cancel" (aOnClick)="visible = false"></any-button>
    <any-button label="Save" (aOnClick)="visible = false"></any-button>
  </div>
</any-dialog>

<any-button label="Edit profile" (aOnClick)="visible = true"></any-button>`,
    javascript: `const dialog = document.querySelector("any-dialog");

dialog.visible = true;
dialog.addEventListener("visibleChange", (event) => {
  console.log("dialog visible:", event.detail);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Dialog opens as a modal overlay with focus trapping, Escape
              dismissal and focus restore. The header provides the accessible
              name.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-button
              label="Edit profile"
              onClick={() => (this.visible = true)}
            ></any-button>
            <any-dialog
              header="Edit profile"
              visible={this.visible}
              onVisibleChange={(event) => (this.visible = event.detail)}
            >
              <div class="dialog-demo-content">
                <div class="dialog-field">
                  <label class="dialog-field-label">Name</label>
                  <any-input-text value="Ada Lovelace"></any-input-text>
                </div>
                <p>Changes are saved when you close the dialog.</p>
              </div>
              <div slot="footer" class="dialog-demo-footer">
                <any-button
                  label="Cancel"
                  onClick={() => (this.visible = false)}
                ></any-button>
                <any-button
                  label="Save"
                  onClick={() => (this.visible = false)}
                ></any-button>
              </div>
            </any-dialog>
          </div>
          <app-code code={this.code} selector="dialog-basic"></app-code>
        </section>
      </Host>
    );
  }
}
