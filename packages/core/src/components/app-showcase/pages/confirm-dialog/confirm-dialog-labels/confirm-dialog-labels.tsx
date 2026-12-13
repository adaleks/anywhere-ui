import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-labels", shadow: false, scoped: true })
export class ConfirmDialogLabels {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Discard changes?" message="Your unsaved edits will be lost." acceptLabel="Discard"></any-confirm-dialog>`,
    html: `<any-confirm-dialog
  [visible]="visible"
  header="Discard changes?"
  message="Your unsaved edits will be lost."
  acceptLabel="Discard"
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
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Custom accept and reject labels.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open confirm dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Discard changes?"
              message="Your unsaved edits will be lost."
              acceptLabel="Discard"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAccept={() => (this.visible = false)}
              onReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-labels"></app-code>
        </section>
      </Host>
    );
  }
}