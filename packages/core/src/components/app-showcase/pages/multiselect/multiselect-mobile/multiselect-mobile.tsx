import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

const LANGUAGES = [
  "JavaScript",
  "TypeScript",
  "Python",
  "Go",
  "Rust",
  "Kotlin",
  "Swift",
  "Java",
  "C#",
  "Ruby",
  "PHP",
  "Dart",
].map((language) => ({ label: language, value: language }));

@Component({
  tag: "multiselect-mobile",
  styleUrl: "multiselect-mobile.scss",
  shadow: false,
  scoped: true,
})
export class MultiselectMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value: string[] = ["TypeScript", "Rust"];

  @State() lastClose = "none";

  code: any = {
    basic: `<any-multiselect placeholder="Select languages" header="Choose languages" device-mode="mobile"></any-multiselect>`,

    html: `<div class="full-card flex justify-content-center">
  <any-multiselect
    id="languages"
    placeholder="Select languages"
    header="Choose languages"
    filter="true"
    done-label="Done"
    device-mode="mobile"
  ></any-multiselect>
</div>
<p>Languages: <span id="languages-value">none</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The bottom sheet on phones and tablets, the anchored panel elsewhere.
setDeviceMode("auto");

const languages = document.getElementById("languages");
languages.options = ["JavaScript", "TypeScript", "Python", "Go", "Rust", "Kotlin", "Swift"].map(
  (name) => ({ label: name, value: name })
);
languages.value = ["TypeScript", "Rust"];
languages.addEventListener("valueChange", (event) => {
  document.getElementById("languages-value").textContent = event.detail.value.join(", ") || "none";
});
languages.addEventListener("aOnPanelHide", () => console.log("sheet closed"));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the options open in a bottom sheet with touch-sized
              rows. The filter and "select all" stay at the top while the list
              scrolls, and the Done button (<code>doneLabel</code>) closes the
              sheet; so do a tap on the backdrop, a swipe down, Escape and the
              close button. The selected values show as chips that wrap in the
              field. The <code>header</code> (or the placeholder) titles the
              sheet. Set <code>deviceMode</code> on the multiselect, on an
              ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <any-multiselect
                  deviceMode={mode}
                  options={LANGUAGES}
                  value={this.value}
                  placeholder="Select languages"
                  header="Choose languages"
                  filter={true}
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.value = event.detail.value ?? [])}
                  onAOnPanelHide={() => (this.lastClose = mode)}
                ></any-multiselect>
              </div>
            ))}
            <p class="device-compare__state">
              Languages: <strong>{this.value.length ? this.value.join(", ") : "none"}</strong> ·
              Last closed: <strong>{this.lastClose}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="multiselect-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
