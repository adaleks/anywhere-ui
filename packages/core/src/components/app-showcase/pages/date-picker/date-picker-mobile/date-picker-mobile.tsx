import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

const formatRange = (value: Date[] | null) => {
  if (!value?.length) return "none";
  const format = (date: Date) =>
    date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return value.length === 2 ? `${format(value[0])} – ${format(value[1])}` : `${format(value[0])} – …`;
};

@Component({
  tag: "date-picker-mobile",
  styleUrl: "date-picker-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DatePickerMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: Date[] | null = null;

  @State() lastVisible = "closed";

  code: any = {
    basic: `<any-date-picker selection-mode="range" header="Choose your stay" device-mode="mobile"></any-date-picker>`,

    html: `<div class="full-card flex justify-content-center">
  <any-date-picker
    id="stay"
    selection-mode="range"
    placeholder="Check-in – check-out"
    header="Choose your stay"
    locale="en-US"
    device-mode="mobile"
  ></any-date-picker>
</div>
<p>Stay: <span id="stay-value">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The bottom sheet on phones and tablets, the anchored panel elsewhere.
setDeviceMode("auto");

const stay = document.getElementById("stay");
stay.minDate = new Date();
stay.addEventListener("valueChange", (event) => {
  const [from, to] = event.detail ?? [];
  document.getElementById("stay-value").textContent =
    from && to ? from.toDateString() + " – " + to.toDateString() : "none";
});
stay.addEventListener("visibleChange", (event) =>
  console.log(event.detail ? "sheet opened" : "sheet closed")
);`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the calendar opens in a bottom sheet titled by{" "}
              <code>header</code>. Days, months, years, the navigation and the
              time selects are touch-sized, a horizontal swipe over the calendar
              changes the month, several months stack, and Today, Clear and
              Done stay pinned below the calendar. The input never raises the
              on-screen keyboard. A swipe down, a tap on the backdrop, Escape or
              the close button close the sheet; focus returns to the input. Set{" "}
              <code>deviceMode</code> on the picker, on an ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-date-picker
                  deviceMode={mode}
                  selectionMode="range"
                  value={this.value}
                  placeholder="Check-in – check-out"
                  header="Choose your stay"
                  locale="en-US"
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.value = event.detail as Date[])}
                  onVisibleChange={(event) =>
                    (this.lastVisible = `${mode} ${event.detail ? "opened" : "closed"}`)
                  }
                ></any-date-picker>
              </div>
            ))}
            <p class="device-compare__state">
              Stay: <strong>{formatRange(this.value)}</strong> · Last:{" "}
              <strong>{this.lastVisible}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="date-picker-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
