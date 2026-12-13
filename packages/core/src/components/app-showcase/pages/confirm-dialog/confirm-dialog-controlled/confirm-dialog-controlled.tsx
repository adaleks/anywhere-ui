import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-controlled", shadow: false, scoped: true })
export class ConfirmDialogControlled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Publish release?" message="The release will be visible to everyone." acceptLabel="Publish"></any-confirm-dialog>`,
    html: `<any-confirm-dialog
  [visible]="visible"
  header="Publish release?"
  message="The release will be visible to everyone."
  acceptLabel="Publish"
  (aOnAccept)="remove()"
></any-confirm-dialog>`,
    javascript: `const dialog = document.querySelector("any-confirm-dialog");
dialog.visible = true;
dialog.addEventListener("accept", () => remove());
dialog.addEventListener("reject", () => console.log("cancelled"));`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Controlled visibility and event-driven actions.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open confirm dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Publish release?"
              message="The release will be visible to everyone."
              acceptLabel="Publish"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAccept={() => (this.visible = false)}
              onReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-controlled"></app-code>
        </section>
      </Host>
    );
  }
}