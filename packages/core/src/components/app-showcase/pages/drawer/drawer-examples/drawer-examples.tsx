import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "drawer-examples",
  styleUrl: "drawer-examples.scss",
  shadow: false,
  scoped: true,
})
export class DrawerExamples {
  @Prop() textId: string = "forms";
  @State() visible = false;

  public code: any = {
    basic: `<any-drawer header="Filters" [visible]="true"></any-drawer>`,
    html: `<any-drawer header="Edit profile" [(visible)]="visible">
  <div class="field">
    <label>Name</label>
    <any-input-text value="Ada Lovelace"></any-input-text>
  </div>
  <div slot="footer">
    <any-button label="Cancel"></any-button>
    <any-button label="Save"></any-button>
  </div>
</any-drawer>`,
    javascript: `const drawer = document.querySelector("any-drawer");\ndrawer.open();`,
  };

  render() {
    const variant = this.textId || "forms";
    return (
      <Host>
        <section class="py-4">
          {variant === "templates" ? (
            <app-docsectiontext textId={variant} textTitle="Header and footer">
              <p>
                Use the header and footer slots for custom actions. The footer
                stays pinned while the content scrolls.
              </p>
            </app-docsectiontext>
          ) : variant === "nonmodal" ? (
            <app-docsectiontext textId={variant} textTitle="Non-modal">
              <p>The drawer stays open while the page behind it remains interactive.</p>
            </app-docsectiontext>
          ) : variant === "mask" ? (
            <app-docsectiontext textId={variant} textTitle="Dismissable mask">
              <p>Clicking the backdrop is disabled; Escape and the close button still work.</p>
            </app-docsectiontext>
          ) : variant === "no-close" ? (
            <app-docsectiontext textId={variant} textTitle="No close button">
              <p>Hide the close icon and use a footer action instead.</p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Form">
              <p>
                A form drawer with labels above inputs and actions in the
                footer. The same focus contract applies as the basic drawer.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card">
            <any-button
              label="Open drawer"
              onClick={() => (this.visible = true)}
            ></any-button>
          </div>
          <any-drawer
            header={variant === "templates" ? "Filters" : "Edit profile"}
            position="right"
            modal={variant !== "nonmodal"}
            dismissableMask={variant !== "mask"}
            closable={variant !== "no-close"}
            visible={this.visible}
            onVisibleChange={(event) => (this.visible = event.detail)}
          >
            {variant === "templates" ? (
              <div class="drawer-template">
                <p>Choose a status and apply the filters.</p>
                <div class="field">
                  <label>Status</label>
                  <any-input-text value="Active"></any-input-text>
                </div>
              </div>
            ) : variant === "nonmodal" || variant === "mask" || variant === "no-close" ? (
              <p>Custom content for this drawer variant.</p>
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
            <div slot="footer" class="drawer-footer">
              <any-button
                label="Cancel"
                onClick={() => (this.visible = false)}
              ></any-button>
              <any-button
                label="Save"
                onClick={() => (this.visible = false)}
              ></any-button>
            </div>
          </any-drawer>
          <app-code code={this.code} selector="drawer-examples"></app-code>
        </section>
      </Host>
    );
  }
}
