import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-controlled", shadow: false, scoped: true })
export class ConfirmDialogControlled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Publish release?" acceptLabel="Publish" rejectLabel="Not yet"></any-confirm-dialog>`,
    html: `<div class="full-card">
  <any-button label="Open confirm dialog"></any-button>
  <any-confirm-dialog
    header="Publish release?"
    message="The release will be visible to everyone."
    acceptLabel="Publish"
    rejectLabel="Not yet"></any-confirm-dialog>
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
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Controlled visibility and event-driven actions.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open publish dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Publish release?"
              message="The release will be visible to everyone."
              acceptLabel="Publish"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAOnAccept={() => (this.visible = false)}
              onAOnReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-controlled"></app-code>
        </section>
      </Host>
    );
  }
}