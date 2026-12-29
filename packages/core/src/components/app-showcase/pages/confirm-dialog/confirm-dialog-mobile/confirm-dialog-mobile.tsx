import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "confirm-dialog-mobile", shadow: false, scoped: true })
export class ConfirmDialogMobile {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() visible = false;
  @State() result = "none";

  public code: any = {
    basic: `<any-confirm-dialog header="Delete file?" message="This cannot be undone." device-mode="mobile"></any-confirm-dialog>`,
    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-button id="delete-file" label="Delete file" style-class="any-button-outlined"></any-button>
  <any-confirm-dialog
    id="confirm-delete"
    header="Delete file?"
    message="report.pdf will be removed. This cannot be undone."
    accept-label="Delete"
    reject-label="Keep"
    severity="danger"
    device-mode="mobile"></any-confirm-dialog>
  <p>Result: <span id="confirm-result">none</span></p>
</div>`,
    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A bottom sheet on phones and tablets, the centered dialog elsewhere.
setDeviceMode("auto");

const confirmDialog = document.getElementById("confirm-delete");
const result = document.getElementById("confirm-result");

document.getElementById("delete-file").addEventListener("click", () => {
  confirmDialog.visible = true;
});
confirmDialog.addEventListener("aOnAccept", () => (result.textContent = "deleted"));
confirmDialog.addEventListener("aOnReject", () => (result.textContent = "kept"));
confirmDialog.addEventListener("visibleChange", (event) => {
  if (!event.detail && result.textContent === "none") result.textContent = "dismissed";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the confirmation opens as a bottom sheet with
              full-width actions side by side in the footer. A swipe down, the
              backdrop, Escape or the close button dismiss it without accepting.
            </p>
          </app-docsectiontext>
          <div class="full-card flex flex-column align-items-center gap-3">
            <any-button
              label="Delete file"
              styleClass="any-button-outlined"
              onClick={() => {
                this.result = "none";
                this.visible = true;
              }}
            ></any-button>
            <any-confirm-dialog
              visible={this.visible}
              header="Delete file?"
              message="report.pdf will be removed. This cannot be undone."
              acceptLabel="Delete"
              rejectLabel="Keep"
              severity="danger"
              deviceMode="mobile"
              onAOnAccept={() => (this.result = "deleted")}
              onAOnReject={() => (this.result = "kept")}
              onVisibleChange={(event) => {
                this.visible = event.detail;
                if (!event.detail && this.result === "none") this.result = "dismissed";
              }}
            ></any-confirm-dialog>
            <p class="m-0">
              Result: <strong>{this.result}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="confirm-dialog-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
