import { Component, Host, Prop, State, h } from "@stencil/core";

type Presentation = "sheet" | "fullscreen";

const PRESENTATIONS: { id: Presentation; label: string }[] = [
  { id: "sheet", label: "Bottom sheet" },
  { id: "fullscreen", label: "Full screen" },
];

@Component({
  tag: "dialog-mobile",
  styleUrl: "dialog-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DialogMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() open: Presentation | null = null;

  @State() name = "Ana";

  @State() saved = "none";

  @State() lastClose = "none";

  code: any = {
    basic: `<any-dialog header="Edit profile" device-mode="mobile">Content</any-dialog>`,

    html: `<div class="full-card flex justify-content-center gap-2">
  <any-button id="open-sheet" label="Bottom sheet"></any-button>
  <any-button id="open-full" label="Full screen" style-class="any-button-outlined"></any-button>
</div>
<any-dialog id="profile" header="Edit profile" device-mode="mobile">
  <any-input-text id="profile-name" placeholder="Name"></any-input-text>
  <p>Your name is shown on your public profile.</p>
  <div slot="footer">
    <any-button id="profile-cancel" label="Cancel" style-class="any-button-text"></any-button>
    <any-button id="profile-save" label="Save"></any-button>
  </div>
</any-dialog>
<p>Saved: <span id="profile-saved">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A bottom sheet or full screen on phones and tablets, the centered window elsewhere.
setDeviceMode("auto");

const dialog = document.getElementById("profile");
const name = document.getElementById("profile-name");

const openAs = (presentation) => {
  dialog.mobilePresentation = presentation;
  dialog.visible = true;
};
document.getElementById("open-sheet").addEventListener("click", () => openAs("sheet"));
document.getElementById("open-full").addEventListener("click", () => openAs("fullscreen"));

document.getElementById("profile-cancel").addEventListener("click", () => dialog.close());
document.getElementById("profile-save").addEventListener("click", () => {
  document.getElementById("profile-saved").textContent = name.value || "none";
  dialog.close();
});
dialog.addEventListener("visibleChange", (event) => {
  if (!event.detail) console.log("closed (button, swipe, backdrop or Escape)");
});`,
  };

  private close(presentation: Presentation) {
    this.lastClose = presentation === "sheet" ? "bottom sheet" : "full screen";
    this.open = null;
  }

  private renderDialog({ id, label }: { id: Presentation; label: string }) {
    return (
      <any-dialog
        header="Edit profile"
        deviceMode="mobile"
        mobilePresentation={id}
        visible={this.open === id}
        onVisibleChange={(event) => {
          if (!event.detail && this.open === id) this.close(id);
        }}
        aria-label={`Edit profile (${label})`}
      >
        <any-input-text
          value={this.name}
          placeholder="Name"
          class="dialog-mobile__field"
          inputStyle={{ width: "100%" }}
          onValueChange={(event) => (this.name = event.detail ?? "")}
        ></any-input-text>
        <p>
          Your name is shown on your public profile. The footer stays pinned
          below the content and above the on-screen keyboard.
        </p>
        <div slot="footer" class="dialog-mobile__actions">
          <any-button
            label="Cancel"
            styleClass="any-button-text"
            onClick={() => this.close(id)}
          ></any-button>
          <any-button
            label="Save"
            onClick={() => {
              this.saved = this.name || "none";
              this.close(id);
            }}
          ></any-button>
        </div>
      </any-dialog>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the dialog opens as a bottom sheet that fits its
              content, or full screen with <code>mobilePresentation</code> for
              long forms. The footer slot stays pinned below the scrolling
              content and above the on-screen keyboard. The close button, a
              swipe down, the backdrop and Escape close it as far as{" "}
              <code>closable</code>, <code>dismissableMask</code> and{" "}
              <code>closeOnEscape</code> allow; focus is trapped and returns to
              the opener.
            </p>
          </app-docsectiontext>
          <div class="full-card dialog-mobile">
            <div class="dialog-mobile__buttons">
              {PRESENTATIONS.map((presentation, index) => (
                <any-button
                  label={presentation.label}
                  styleClass={index ? "any-button-outlined" : undefined}
                  onClick={() => (this.open = presentation.id)}
                ></any-button>
              ))}
            </div>
            {PRESENTATIONS.map((presentation) => this.renderDialog(presentation))}
            <p class="dialog-mobile__state">
              Saved: <strong>{this.saved}</strong> · Last closed:{" "}
              <strong>{this.lastClose}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="dialog-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
