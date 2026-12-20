import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;
const PERIODS = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year" },
];

@Component({
  tag: "select-button-mobile",
  styleUrl: "select-button-mobile.scss",
  shadow: false,
  scoped: true,
})
export class SelectButtonMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() period = "week";

  code: any = {
    basic: `<any-select-button id="period" device-mode="mobile"></any-select-button>`,

    html: `<div class="report" device-mode="mobile">
  <any-select-button id="period" aria-label="Period" value="week"></any-select-button>
  <p>Period: <span id="period-value">week</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const period = document.getElementById("period");
period.options = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
  { label: "Quarter", value: "quarter" },
  { label: "Year", value: "year" },
];
period.addEventListener("valueChange", (event) => {
  document.getElementById("period-value").textContent = event.detail.value ?? "none";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode every segment reaches the 44px touch target with
              16px text. Segments keep their width: when they do not fit a
              narrow phone, the group scrolls sideways instead of squeezing the
              labels. Hover colours are left out, because a tap would leave them
              stuck. Set <code>deviceMode</code> on the group, on an ancestor or
              globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-select-button
                  class="select-button-mobile__group"
                  deviceMode={mode}
                  options={PERIODS}
                  value={this.period}
                  allowEmpty={false}
                  ariaLabel="Period"
                  onValueChange={(event) => (this.period = event.detail?.value)}
                ></any-select-button>
              </div>
            ))}
            <p class="device-compare__state">
              Period: <strong>{this.period ?? "none"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="select-button-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
