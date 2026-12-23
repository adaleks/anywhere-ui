import { Component, Host, Prop, State, h } from "@stencil/core";

const ROWS = ["Wi-Fi", "Bluetooth", "Notifications", "Display", "Battery", "Storage", "Privacy", "About phone"];

@Component({
  tag: "ripple-effect-mobile",
  styleUrl: "ripple-effect-mobile.scss",
  shadow: false,
  scoped: true,
})
export class RippleEffectMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() opened = "";

  @State() taps = 0;

  code: any = {
    basic: `<div class="settings-row">
  Wi-Fi
  <any-ripple-effect device-mode="mobile"></any-ripple-effect>
</div>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div id="settings" class="settings-list" style="width: 18rem; max-height: 14rem; overflow-y: auto">
    <div class="settings-row" role="button" tabindex="0">Wi-Fi<any-ripple-effect device-mode="mobile"></any-ripple-effect></div>
    <div class="settings-row" role="button" tabindex="0">Bluetooth<any-ripple-effect device-mode="mobile"></any-ripple-effect></div>
    <div class="settings-row" role="button" tabindex="0">Notifications<any-ripple-effect device-mode="mobile"></any-ripple-effect></div>
    <div class="settings-row" role="button" tabindex="0">Display<any-ripple-effect device-mode="mobile"></any-ripple-effect></div>
  </div>
  <p>Opened: <span id="opened">none</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The ink stays under a resting finger on phones and tablets.
setDeviceMode("auto");

const opened = document.getElementById("opened");

document.querySelectorAll("#settings .settings-row").forEach((row) => {
  row.addEventListener("click", () => (opened.textContent = row.textContent.trim()));
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A finger starts the ripple after a short rest, or at once when it
              lifts sooner, so the tap is never delayed; a touch that turns into
              a scroll shows no ripple. In mobile mode the ink stays while a
              finger holds a row and fades when it lifts. Scroll the list with a
              finger to see that only taps ripple.
            </p>
          </app-docsectiontext>
          <div class="full-card ripple-effect-mobile">
            <div class="ripple-effect-mobile__list">
              {ROWS.map((row) => (
                <div
                  class="ripple-effect-mobile__row"
                  role="button"
                  tabindex="0"
                  onClick={() => {
                    this.opened = row;
                    this.taps += 1;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      this.opened = row;
                      this.taps += 1;
                    }
                  }}
                >
                  {row}
                  <any-ripple-effect deviceMode="mobile"></any-ripple-effect>
                </div>
              ))}
            </div>
            <p class="ripple-effect-mobile__state">
              Opened: <strong>{this.opened || "none"}</strong> · taps: <strong>{this.taps}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="ripple-effect-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
