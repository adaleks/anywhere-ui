import { Component, Host, Prop, State, h } from "@stencil/core";

const CITIES = [
  { label: "Amsterdam", value: "AMS" },
  { label: "Belgrade", value: "BEG" },
  { label: "Berlin", value: "BER", disabled: true },
  { label: "Lisbon", value: "LIS" },
  { label: "London", value: "LON" },
  { label: "Madrid", value: "MAD" },
  { label: "Paris", value: "PAR" },
  { label: "Rome", value: "ROM" },
];

@Component({
  tag: "listbox-keyboard",
  styleUrl: "listbox-keyboard.scss",
  shadow: false,
  scoped: true,
})
export class ListboxKeyboard {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string[] = ["BEG"];

  public code: any = {
    basic: `<any-listbox multiple aria-label="Cities"></any-listbox>`,

    html: `<div class="full-card flex justify-content-center">
  <div class="listbox-keyboard-stack">
    <any-listbox id="listboxKeyboard" multiple aria-label="Cities"></any-listbox>
    <p id="listboxKeyboardState">Selected: BEG</p>
  </div>
</div>`,

    javascript: `const cities = [
  { label: "Amsterdam", value: "AMS" },
  { label: "Belgrade", value: "BEG" },
  { label: "Berlin", value: "BER", disabled: true },
  { label: "Lisbon", value: "LIS" },
  { label: "London", value: "LON" },
  { label: "Madrid", value: "MAD" },
  { label: "Paris", value: "PAR" },
  { label: "Rome", value: "ROM" },
];

const listbox = document.getElementById("listboxKeyboard");
const state = document.getElementById("listboxKeyboardState");

listbox.options = cities;
listbox.value = ["BEG"];
listbox.anyStyle = { width: "18rem" };

// Tab focuses the list. Arrow Up/Down, Home/End and typing move the active
// option (Berlin is disabled and skipped); Space or Enter toggles it.
listbox.addEventListener("valueChange", (event) => {
  state.textContent = "Selected: " + (event.detail.value.join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Listbox follows the WAI-ARIA listbox pattern. The list is a single
              tab stop with <code>role="listbox"</code> and points at the active
              option through <code>aria-activedescendant</code>. Arrow Up/Down
              move the active option, Home/End jump to the first or last one and
              typing jumps to the next option whose label starts with the typed
              text. Space or Enter selects the active option, or toggles it in a
              multiple selection. Disabled options are skipped, and{" "}
              <code>aria-label</code> names the list. In a filtered list, Arrow
              Down moves from the filter into the options.
            </p>
          </app-docsectiontext>
          <div class="full-card flex justify-content-center">
            <div class="listbox-keyboard-stack">
              <any-listbox
                id="listboxKeyboard"
                multiple={true}
                ariaLabel="Cities"
                options={CITIES}
                value={this.value}
                anyStyle={{ width: "18rem" }}
                onValueChange={(event) => (this.value = event.detail.value)}
              ></any-listbox>
              <p class="listbox-keyboard-state" id="listboxKeyboardState">
                Selected: {(this.value || []).join(", ") || "none"}
              </p>
            </div>
          </div>
          <app-code code={this.code} selector="listbox-keyboard"></app-code>
        </section>
      </Host>
    );
  }
}
