import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-basic", shadow: false, scoped: true })
export class ConfirmDialogBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Delete project" message="This cannot be undone." acceptLabel="Delete"></any-confirm-dialog>`,
    html: `<div class="full-card">
  <any-button label="Open confirm dialog"></any-button>
  <any-confirm-dialog
    header="Delete project"
    message="This cannot be undone."
    acceptLabel="Delete"
    rejectLabel="Cancel"></any-confirm-dialog>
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
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Opens a confirmation dialog with accept and reject actions.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open confirm dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Delete project"
              message="This cannot be undone."
              acceptLabel="Delete"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAOnAccept={() => (this.visible = false)}
              onAOnReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-basic"></app-code>
        </section>
      </Host>
    );
  }
}