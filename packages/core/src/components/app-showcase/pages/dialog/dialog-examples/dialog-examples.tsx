import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "dialog-examples",
  styleUrl: "dialog-examples.scss",
  shadow: false,
  scoped: true,
})
export class DialogExamples {
  @Prop() textId: string = "forms";
  @State() visible = false;

  public code: any = {
    basic: `<any-dialog header="Settings" [visible]="true"></any-dialog>`,
    html: `<any-dialog header="Profile" [(visible)]="visible">
  <div class="field">
    <label>Name</label>
    <any-input-text value="Ada Lovelace"></any-input-text>
  </div>
  <div slot="footer">
    <any-button label="Cancel"></any-button>
    <any-button label="Save"></any-button>
  </div>
</any-dialog>`,
    javascript: `const dialog = document.querySelector("any-dialog");\ndialog.open();`,
  };

  private open() {
    this.visible = true;
  }

  render() {
    const variant = this.textId || "forms";
    return (
      <Host>
        <section class="py-4">
          {variant === "templates" ? (
            <app-docsectiontext textId={variant} textTitle="Templates">
              <p>
                Replace the header and footer with custom slots while keeping
                the dialog focus and Escape contract.
              </p>
            </app-docsectiontext>
          ) : variant === "mask" ? (
            <app-docsectiontext textId={variant} textTitle="Dismissable mask">
              <p>
                With <code>dismissableMask="false"</code>, clicking the backdrop
                does nothing. The close button and Escape still work.
              </p>
            </app-docsectiontext>
          ) : variant === "no-close" ? (
            <app-docsectiontext textId={variant} textTitle="No close button">
              <p>
                Hide the close icon with <code>closable="false"</code> and
                provide your own action in the footer.
              </p>
            </app-docsectiontext>
          ) : variant === "long-content" ? (
            <app-docsectiontext textId={variant} textTitle="Long content">
              <p>
                Long dialogs keep their header and footer fixed while the
                content region scrolls. Focus remains trapped inside.
              </p>
            </app-docsectiontext>
          ) : variant === "non-modal" ? (
            <app-docsectiontext textId={variant} textTitle="Non-modal">
              <p>
                Set <code>modal="false"</code> to let users interact with the
                page while the dialog stays open. Focus is not trapped.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Form">
              <p>
                A form dialog with labels above inputs and actions in the
                footer. Escape and the close button share the same dismissal.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card">
            <any-button
              label={variant === "non-modal" ? "Open non-modal" : "Open dialog"}
              onClick={() => this.open()}
            ></any-button>
          </div>
          <any-dialog
            header={
              variant === "long-content"
                ? "Terms"
                : variant === "non-modal"
                  ? "Non-modal"
                  : "Profile"
            }
            modal={variant !== "non-modal"}
            dismissableMask={variant !== "mask"}
            closable={variant !== "no-close"}
            visible={this.visible}
            onVisibleChange={(event) => (this.visible = event.detail)}
          >
            {variant === "templates" || variant === "mask" || variant === "no-close" ? (
              <div class="template-content">
                <p>Custom slotted content for the dialog body.</p>
              </div>
            ) : variant === "long-content" ? (
              <div class="long-copy">
                {Array.from({ length: 12 }, (_, index) => (
                  <p>
                    Section {index + 1}. The content area scrolls independently
                    while the dialog stays inside the viewport.
                  </p>
                ))}
              </div>
            ) : variant === "non-modal" ? (
              <p>
                This dialog is non-modal. The page behind it stays interactive
                and focus is not trapped.
              </p>
            ) : (
              <div class="form-grid">
                <div class="field">
                  <label>Name</label>
                  <any-input-text value="Ada Lovelace"></any-input-text>
                </div>
                <div class="field">
                  <label>Email</label>
                  <any-input-text value="ada@example.com"></any-input-text>
                </div>
              </div>
            )}
            <div slot="footer" class="dialog-footer">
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
          <app-code code={this.code} selector="dialog-examples"></app-code>
        </section>
      </Host>
    );
  }
}
