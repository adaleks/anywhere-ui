import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-danger", shadow: false, scoped: true })
export class ConfirmDialogDanger {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  public code: any = {
    basic: `<any-confirm-dialog header="Delete workspace" message="This permanently deletes the workspace and all files."
              severity="danger" acceptLabel="Delete workspace"></any-confirm-dialog>`,
    html: `<any-confirm-dialog
  [visible]="visible"
  header="Delete workspace"
  message="This permanently deletes the workspace and all files."
              severity="danger"
  acceptLabel="Delete workspace"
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
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}><p>Uses the danger variant for destructive actions.</p></app-docsectiontext>
          <div class="full-card">
            <any-button label="Open danger dialog" onClick={() => (this.visible = true)}></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Delete workspace"
              message="This permanently deletes the workspace and all files."
              severity="danger"
              acceptLabel="Delete workspace"
              onVisibleChange={(event) => (this.visible = event.detail)}
              onAccept={() => (this.visible = false)}
              onReject={() => (this.visible = false)}
            ></any-confirm-dialog>
          </div>
          <app-code code={this.code} selector="confirm-dialog-danger"></app-code>
        </section>
      </Host>
    );
  }
}