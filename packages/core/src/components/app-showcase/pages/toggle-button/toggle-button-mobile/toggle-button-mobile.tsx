import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "toggle-button-mobile",
  styleUrl: "toggle-button-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ToggleButtonMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() following = false;

  code: any = {
    basic: `<any-toggle-button checked-label="Following" unchecked-label="Follow" device-mode="mobile"></any-toggle-button>`,

    html: `<div class="profile" device-mode="mobile">
  <any-toggle-button
    id="follow"
    checked-label="Following"
    unchecked-label="Follow"
    checked-icon="fa-solid:check"
    unchecked-icon="fa-solid:plus"
  ></any-toggle-button>
  <p>Following: <span id="follow-value">no</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const follow = document.getElementById("follow");
follow.addEventListener("valueChange", (event) => {
  document.getElementById("follow-value").textContent = event.detail.checked ? "yes" : "no";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the button reaches the 44px touch target with 16px
              text, whatever its size. Touch screens keep the hover state after
              a tap, so the hover colours are left out and a press shows them
              instead. Set <code>deviceMode</code> on the button, on an ancestor
              or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__row" device-mode={mode}>
                  <any-toggle-button
                    checked={this.following}
                    checkedLabel="Following"
                    uncheckedLabel="Follow"
                    checkedIcon="fa-solid:check"
                    uncheckedIcon="fa-solid:plus"
                    onValueChange={(event) => (this.following = !!event.detail?.checked)}
                  ></any-toggle-button>
                  <any-toggle-button
                    size="small"
                    checkedLabel="Muted"
                    uncheckedLabel="Mute"
                    checkedIcon="fa-solid:volume-mute"
                    uncheckedIcon="fa-solid:volume-up"
                  ></any-toggle-button>
                  <any-toggle-button
                    checkedLabel="Blocked"
                    uncheckedLabel="Block"
                    disabled={true}
                  ></any-toggle-button>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Following: <strong>{this.following ? "yes" : "no"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="toggle-button-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
