import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

const CITIES = ["Belgrade", "Novi Sad", "Nis", "Kragujevac", "Subotica", "Zrenjanin"].map(
  (city) => ({ label: city, value: city })
);

@Component({
  tag: "listbox-mobile",
  styleUrl: "listbox-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ListboxMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() city = "Novi Sad";

  @State() cities: string[] = ["Belgrade"];

  code: any = {
    basic: `<any-listbox filter="true" device-mode="mobile"></any-listbox>`,

    html: `<div class="settings" device-mode="mobile">
  <any-listbox id="city" filter="true"></any-listbox>
  <any-listbox id="cities" multiple="true" checkbox="true"></any-listbox>
  <p>City: <span id="city-value">Novi Sad</span> · Cities: <span id="cities-value">Belgrade</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized rows on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const options = ["Belgrade", "Novi Sad", "Nis", "Kragujevac", "Subotica", "Zrenjanin"].map(
  (name) => ({ label: name, value: name })
);
const city = document.getElementById("city");
const cities = document.getElementById("cities");
city.options = options;
city.value = "Novi Sad";
cities.options = options;
cities.value = ["Belgrade"];

city.addEventListener("valueChange", (event) => {
  document.getElementById("city-value").textContent = event.detail.value ?? "none";
});
cities.addEventListener("valueChange", (event) => {
  document.getElementById("cities-value").textContent = event.detail.value.join(", ") || "none";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the rows are touch-sized, the filter uses 16px text
              (no zoom on focus) and a single-selection list marks the chosen
              option with a checkmark. Rows show no hover colour after a tap;
              with <code>checkbox</code> the whole row toggles. Keyboard and
              screen-reader behaviour stay the same. Set <code>deviceMode</code>{" "}
              on the listbox, on an ancestor or globally; a listbox inside a
              Dropdown or MultiSelect follows it.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="listbox-mobile__lists" device-mode={mode}>
                  <any-listbox
                    options={CITIES}
                    value={this.city}
                    filter={true}
                    scrollerHeight="14rem"
                    onValueChange={(event) => (this.city = event.detail.value)}
                  ></any-listbox>
                  <any-listbox
                    options={CITIES}
                    value={this.cities}
                    multiple={true}
                    checkbox={true}
                    scrollerHeight="14rem"
                    onValueChange={(event) => (this.cities = event.detail.value ?? [])}
                  ></any-listbox>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              City: <strong>{this.city ?? "none"}</strong> · Cities:{" "}
              <strong>{this.cities.length ? this.cities.join(", ") : "none"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="listbox-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
