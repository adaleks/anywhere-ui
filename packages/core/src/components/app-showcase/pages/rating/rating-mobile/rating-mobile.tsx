import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "rating-mobile",
  styleUrl: "rating-mobile.scss",
  shadow: false,
  scoped: true,
})
export class RatingMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: number | null = 3;

  code: any = {
    basic: `<any-rating device-mode="mobile"></any-rating>`,

    html: `<form class="review" device-mode="mobile">
  <label for="trip">Rate your trip</label>
  <any-rating id="trip" name="trip" value="3" helper-text="Tap a star; tap it again to clear."></any-rating>
</form>
<p>Value: <span id="trip-value">3</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized stars on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const trip = document.getElementById("trip");
const value = document.getElementById("trip-value");
trip.addEventListener("valueChange", (event) => {
  value.textContent = event.detail ?? "none";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode every star reaches the 44px touch target with a larger icon, and a tap picks a star without
              leaving a hover preview behind. Set <code>deviceMode</code> on the rating, on an ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">{mode === "mobile" ? "Mobile" : "Desktop"}</span>
                <div class="device-compare__field">
                  <any-rating
                    deviceMode={mode}
                    helperText="Tap a star; tap it again to clear."
                    pt={{ root: { "aria-label": `Rate your trip (${mode})` } }}
                    value={this.value}
                    onValueChange={(event: CustomEvent<number | null>) => (this.value = event.detail)}
                  ></any-rating>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Value: <strong>{this.value ?? "none"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="rating-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
