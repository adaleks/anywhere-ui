import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "tooltip-mobile",
  styleUrl: "tooltip-mobile.scss",
  shadow: false,
  scoped: true,
})
export class TooltipMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() saved = 0;

  @State() last = "none";

  code: any = {
    basic: `<any-tooltip content="Help text" device-mode="mobile">
  <span tabindex="0">What is this?</span>
</any-tooltip>`,

    html: `<div class="full-card flex flex-wrap justify-content-center align-items-center gap-3">
  <any-tooltip id="fee-help" content="A 2% fee applies to card payments." device-mode="mobile">
    <span class="help" tabindex="0">Fees</span>
  </any-tooltip>
  <any-tooltip id="save-help" content="Saves a draft; publish it later." device-mode="mobile">
    <any-button id="save" label="Save"></any-button>
  </any-tooltip>
</div>
<p>Saved <span id="save-count">0</span> times · Last tooltip: <span id="tooltip-last">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Tap and long press on phones and tablets, hover and focus elsewhere.
setDeviceMode("auto");

let saved = 0;
document.getElementById("save").addEventListener("click", () => {
  document.getElementById("save-count").textContent = String(++saved);
});

for (const tooltip of document.querySelectorAll("any-tooltip")) {
  tooltip.addEventListener("aOnShow", () => {
    document.getElementById("tooltip-last").textContent = tooltip.id;
  });
}`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A touch screen has no hover, so in mobile mode a tap on the
              trigger shows the tooltip. When the trigger has its own action (a
              button, a link or a field), the tap keeps that action and a long
              press shows the tooltip instead. A tap elsewhere hides it, and{" "}
              <code>touchHideDelay</code> (3 seconds by default) hides it on its
              own. The tooltip stays inside the screen at 320px.
            </p>
          </app-docsectiontext>
          <div class="full-card tooltip-mobile">
            <div class="tooltip-mobile__row">
              <any-tooltip
                content="A 2% fee applies to card payments."
                deviceMode="mobile"
                onAOnShow={() => (this.last = "fees (tap)")}
              >
                <span class="tooltip-mobile__help" tabindex="0">
                  <i class="iconify" data-icon="fa-solid:info-circle"></i>
                  Fees
                </span>
              </any-tooltip>
              <any-tooltip
                content="Saves a draft; publish it later."
                deviceMode="mobile"
                onAOnShow={() => (this.last = "save (long press)")}
              >
                <any-button
                  label="Save"
                  icon="fa-solid:floppy-disk"
                  onClick={() => this.saved++}
                ></any-button>
              </any-tooltip>
            </div>
            <p class="tooltip-mobile__state">
              Saved <strong>{this.saved}</strong> times · Last tooltip:{" "}
              <strong>{this.last}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="tooltip-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
