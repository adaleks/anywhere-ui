import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

const CITIES = [
  "Belgrade",
  "Novi Sad",
  "Nis",
  "Kragujevac",
  "Subotica",
  "Zrenjanin",
  "Pancevo",
  "Cacak",
  "Kraljevo",
  "Smederevo",
  "Leskovac",
  "Valjevo",
].map((city) => ({ label: city, value: city }));

@Component({
  tag: "dropdown-mobile",
  styleUrl: "dropdown-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DropdownMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string = null;

  @State() lastClose = "none";

  code: any = {
    basic: `<any-dropdown placeholder="Select a city" header="Choose a city" device-mode="mobile"></any-dropdown>`,

    html: `<div class="full-card flex justify-content-center">
  <any-dropdown
    id="city"
    placeholder="Select a city"
    header="Choose a city"
    filter="true"
    device-mode="mobile"
  ></any-dropdown>
</div>
<p>City: <span id="city-value">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The bottom sheet on phones and tablets, the anchored panel elsewhere.
setDeviceMode("auto");

const city = document.getElementById("city");
city.options = ["Belgrade", "Novi Sad", "Nis", "Kragujevac", "Subotica", "Zrenjanin"].map(
  (name) => ({ label: name, value: name })
);
city.addEventListener("valueChange", (event) => {
  document.getElementById("city-value").textContent = event.detail.value ?? "none";
});
city.addEventListener("aOnPanelHide", () => console.log("sheet closed"));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the options open in a bottom sheet with touch-sized
              rows and a checkmark on the selected option; the sheet scrolls to
              it on open. The <code>header</code> (or the placeholder) titles
              the sheet, the filter stays at the top, and a tap on the backdrop,
              a swipe down, Escape or the close button closes it. Set{" "}
              <code>deviceMode</code> on the dropdown, on an ancestor or
              globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-dropdown
                  deviceMode={mode}
                  options={CITIES}
                  value={this.value}
                  placeholder="Select a city"
                  header="Choose a city"
                  filter={true}
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.value = event.detail.value)}
                  onAOnPanelHide={() => (this.lastClose = mode)}
                ></any-dropdown>
              </div>
            ))}
            <p class="device-compare__state">
              City: <strong>{this.value ?? "none"}</strong> · Last closed:{" "}
              <strong>{this.lastClose}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="dropdown-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
