import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-labels", shadow: false, scoped: true })
export class ConfirmDialogLabels {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Discard changes?" acceptLabel="Discard" rejectLabel="Keep editing"></any-confirm-dialog>`,
    html: `<div class="full-card">
  <any-button label="Open confirm dialog"></any-button>
  <any-confirm-dialog
    header="Discard changes?"
    message="Your unsaved edits will be lost."
    acceptLabel="Discard"
    rejectLabel="Keep editing"></any-confirm-dialog>
</div>`,
    javascript: `const dialog = document.querySelector("any-confirm-dialog");
const trigger = document.querySelector(".full-card any-button");

trigger.addEventListener("click", () => {
  dialog.visible = true;
});

dialog.addEventListener("aOnAccept", () => {
  console.log("confirmed");
  dialog.visible = false;
});

dialog.addEventListener("aOnReject", () => {
  console.log("rejected");
  dialog.visible = false;
});`,
  };
  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Custom accept and reject labels.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open discard dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Discard changes?"
              message="Your unsaved edits will be lost."
              acceptLabel="Discard"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAOnAccept={() => (this.visible = false)}
              onAOnReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-labels"></app-code>
        </section>
      </Host>
    );
  }
}