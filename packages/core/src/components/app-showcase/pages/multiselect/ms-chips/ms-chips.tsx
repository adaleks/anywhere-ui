import { Component, Host, Prop, State, h } from "@stencil/core";

const SKILLS = [
  { label: "TypeScript", value: "ts" },
  { label: "Web Components", value: "wc" },
  { label: "Accessibility", value: "a11y" },
  { label: "Testing", value: "test" },
  { label: "Design systems", value: "ds" },
  { label: "Performance", value: "perf" },
];

@Component({
  tag: "ms-chips",
  shadow: false,
  scoped: true,
})
export class MsChips {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value: string[] = ["ts", "wc", "a11y"];

  public code: any = {
    basic: `<any-multiselect display="chip"></any-multiselect>`,
    html: `<div class="full-card select-button-demo-stack">
  <any-multiselect id="skills" display="chip" placeholder="Pick skills" style="width: 18rem"></any-multiselect>
  <p id="skills-state">Selected: ts, wc, a11y</p>
</div>`,
    javascript: `const multiselect = document.querySelector("#skills");
const state = document.querySelector("#skills-state");
multiselect.options = [
  { label: "TypeScript", value: "ts" },
  { label: "Web Components", value: "wc" },
  { label: "Accessibility", value: "a11y" },
  { label: "Testing", value: "test" },
  { label: "Design systems", value: "ds" },
  { label: "Performance", value: "perf" },
];
multiselect.value = ["ts", "wc", "a11y"];
// The × on a chip or Backspace in the focused field removes a value.
multiselect.addEventListener("valueChange", (event) => {
  state.textContent = "Selected: " + (event.detail.value.join(", ") || "none");
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>display="chip"</code> shows each selected value as a removable Chip instead of a
              comma separated list. Click the × on a chip, or press Backspace while the field has focus,
              to remove a value; disabled and read-only fields keep their chips.
            </p>
          </app-docsectiontext>
          <div class="full-card select-button-demo-stack">
            <any-multiselect
              display="chip"
              placeholder="Pick skills"
              anyStyle={{ width: "18rem" }}
              options={SKILLS}
              value={this.value}
              onValueChange={(event) => (this.value = event.detail.value)}
            ></any-multiselect>
            <p class="select-button-demo-state">Selected: {this.value.join(", ") || "none"}</p>
          </div>
          <app-code code={this.code} selector="ms-chips"></app-code>
        </section>
      </Host>
    );
  }
}
