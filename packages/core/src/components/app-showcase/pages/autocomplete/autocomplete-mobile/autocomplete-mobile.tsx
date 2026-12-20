import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

const COUNTRIES = [
  "Austria",
  "Belgium",
  "Bosnia and Herzegovina",
  "Croatia",
  "Czechia",
  "Denmark",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "Italy",
  "Montenegro",
  "Netherlands",
  "North Macedonia",
  "Portugal",
  "Serbia",
  "Slovenia",
  "Spain",
].map((country) => ({ label: country, value: country }));

@Component({
  tag: "autocomplete-mobile",
  styleUrl: "autocomplete-mobile.scss",
  shadow: false,
  scoped: true,
})
export class AutocompleteMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string = null;

  @State() lastQuery = "none";

  code: any = {
    basic: `<any-autocomplete placeholder="Search a country" header="Choose a country" device-mode="mobile"></any-autocomplete>`,

    html: `<div class="full-card flex justify-content-center">
  <any-autocomplete
    id="country"
    placeholder="Search a country"
    header="Choose a country"
    show-clear="true"
    device-mode="mobile"
  ></any-autocomplete>
</div>
<p>Country: <span id="country-value">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The full-screen search on phones and tablets, the anchored panel elsewhere.
setDeviceMode("auto");

const country = document.getElementById("country");
country.options = ["Austria", "Croatia", "Germany", "Serbia", "Slovenia", "Spain"].map(
  (name) => ({ label: name, value: name })
);
country.addEventListener("valueChange", (event) => {
  document.getElementById("country-value").textContent = event.detail ?? "none";
});
country.addEventListener("aOnQuery", (event) => console.log("query", event.detail.query));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a tap on the field opens a full-screen search: the
              search input sits at the top, so the on-screen keyboard never
              covers it, and the suggestions below it use touch-sized rows with
              a checkmark on the current value. Picking a suggestion returns it
              to the field; the close button or Escape leave the value
              unchanged, and the focus goes back to the field. The{" "}
              <code>header</code> (or the placeholder) titles the search. Set{" "}
              <code>deviceMode</code> on the autocomplete, on an ancestor or
              globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-autocomplete
                  deviceMode={mode}
                  options={COUNTRIES}
                  value={this.value}
                  placeholder="Search a country"
                  header="Choose a country"
                  showClear={true}
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.value = event.detail)}
                  onAOnQuery={(event) =>
                    (this.lastQuery =
                      (event as CustomEvent<{ query: string }>).detail.query || "empty")
                  }
                ></any-autocomplete>
              </div>
            ))}
            <p class="device-compare__state">
              Country: <strong>{this.value ?? "none"}</strong> · Last query:{" "}
              <strong>{this.lastQuery}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="autocomplete-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
