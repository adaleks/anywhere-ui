import { Component, Host, Prop, State, h } from "@stencil/core";

const FRAMEWORKS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];

const COUNTRIES = [
  { label: "Serbia", value: "rs" },
  { label: "Slovenia", value: "si" },
  { label: "Croatia", value: "hr" },
  { label: "Bosnia and Herzegovina", value: "ba" },
  { label: "North Macedonia", value: "mk" },
];

@Component({
  tag: "autocomplete-demo",
  shadow: false,
  scoped: true,
})
export class AutoCompleteDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() asyncOptions: any[] = [];
  @State() loading: boolean = false;
  @State() frameworks: string[] = ["react", "svelte"];
  @State() country: string = null;
  @State() lastQuery = "none";

  private timer: number;

  private get code(): any {
    const tag = `<any-autocomplete`;
    if (this.textId === "multiple") {
      return {
        basic: `${tag} multiple placeholder="Search frameworks"></any-autocomplete>`,
        html: `<div class="full-card">
  ${tag}
    id="frameworks"
    multiple
    show-clear
    placeholder="Search frameworks"
  ></any-autocomplete>
  <p>Selected: <span id="frameworks-value">react, svelte</span></p>
</div>`,
        javascript: `const frameworks = document.getElementById("frameworks");
frameworks.options = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];
frameworks.value = ["react", "svelte"];
frameworks.addEventListener("valueChange", (event) => {
  document.getElementById("frameworks-value").textContent = event.detail.join(", ") || "none";
});`,
      };
    }
    if (this.textId === "dropdown") {
      return {
        basic: `${tag} dropdown placeholder="Pick a country"></any-autocomplete>`,
        html: `<div class="full-card">
  ${tag}
    id="country"
    dropdown
    dropdown-mode="blank"
    show-clear
    placeholder="Pick a country"
  ></any-autocomplete>
  <p>Country: <span id="country-value">none</span> · Last query: <span id="country-query">none</span></p>
</div>`,
        javascript: `const country = document.getElementById("country");
country.options = [
  { label: "Serbia", value: "rs" },
  { label: "Slovenia", value: "si" },
  { label: "Croatia", value: "hr" },
  { label: "Bosnia and Herzegovina", value: "ba" },
  { label: "North Macedonia", value: "mk" },
];
country.addEventListener("valueChange", (event) => {
  document.getElementById("country-value").textContent = event.detail ?? "none";
});
// the button sends an empty query (blank) or the typed text (current)
country.addEventListener("aOnQuery", (event) => {
  document.getElementById("country-query").textContent = event.detail.query || "empty";
});`,
      };
    }
    if (this.textId === "disabled") {
      return {
        basic: `${tag} disabled value="react"></any-autocomplete>`,
        html: `<div class="full-card">
  ${tag} disabled value="react"></any-autocomplete>
</div>`,
        javascript: `const ac = document.querySelector("any-autocomplete");
ac.options = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
];`,
      };
    }
    if (this.textId === "custom") {
      return {
        basic: `${tag} allow-custom placeholder="Type a value"></any-autocomplete>`,
        html: `<div class="full-card">
  ${tag} allow-custom placeholder="Type a value"></any-autocomplete>
</div>`,
        javascript: `const ac = document.querySelector("any-autocomplete");
ac.allowCustom = true;
ac.addEventListener("valueChange", (event) => console.log("selected", event.detail));`,
      };
    }
    if (this.textId === "async") {
      return {
        basic: `${tag} placeholder="Search a country"></any-autocomplete>`,
        html: `<div class="full-card">
  ${tag} placeholder="Search a country"></any-autocomplete>
</div>`,
        javascript: `const ac = document.querySelector("any-autocomplete");
ac.addEventListener("aOnQuery", (event) => {
  const query = event.detail.query.toLowerCase();
  ac.options = countries.filter((item) => item.label.toLowerCase().includes(query));
});`,
      };
    }
    return {
      basic: `${tag} placeholder="Search a framework"></any-autocomplete>`,
      html: `<div class="full-card">
  ${tag} placeholder="Search a framework"></any-autocomplete>
</div>`,
      javascript: `const ac = document.querySelector("any-autocomplete");
ac.options = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];`,
    };
  }

  private search(query: string) {
    window.clearTimeout(this.timer);
    this.loading = true;
    this.timer = window.setTimeout(() => {
      const q = query.toLowerCase();
      this.asyncOptions = COUNTRIES.filter((item) =>
        item.label.toLowerCase().includes(q)
      );
      this.loading = false;
    }, 250);
  }

  private describe(): string {
    if (this.textId === "multiple") {
      return "With multiple the value is an array and every chosen option is a chip in the field. Choosing a chosen suggestion again removes it; Backspace in an empty query removes the last chip, Arrow Left and Right move through the chips and Backspace or Delete removes the active one.";
    }
    if (this.textId === "dropdown") {
      return "The dropdown button lists the suggestions without typing: dropdownMode blank shows every option (aOnQuery gets an empty query), current the suggestions for the typed text. It ignores minLength and keeps the focus in the input.";
    }
    if (this.textId === "disabled") {
      return "The input and overlay are disabled; the selected value stays visible.";
    }
    if (this.textId === "custom") {
      return "With allowCustom, a typed value that is not in the options is emitted when the field is committed.";
    }
    if (this.textId === "async") {
      return "Listen to aOnQuery to load suggestions asynchronously and set loading while the request is pending.";
    }
    return "Filter local options while typing and select a suggestion with the mouse or keyboard.";
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>{this.describe()}</p>
          </app-docsectiontext>
          <div class="full-card">
            {this.textId === "multiple" ? (
              <div class="select-button-demo-stack">
                <any-autocomplete
                  multiple
                  showClear
                  options={FRAMEWORKS}
                  value={this.frameworks}
                  placeholder="Search frameworks"
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.frameworks = event.detail)}
                ></any-autocomplete>
                <p class="select-button-demo-state">
                  Selected: <strong>{this.frameworks.join(", ") || "none"}</strong>
                </p>
              </div>
            ) : this.textId === "dropdown" ? (
              <div class="select-button-demo-stack">
                <any-autocomplete
                  dropdown
                  dropdownMode="blank"
                  showClear
                  options={COUNTRIES}
                  value={this.country}
                  placeholder="Pick a country"
                  anyStyle={{ width: "18rem", maxWidth: "100%" }}
                  onValueChange={(event) => (this.country = event.detail)}
                  onAOnQuery={(event) =>
                    (this.lastQuery =
                      (event as CustomEvent<{ query: string }>).detail.query || "empty")
                  }
                ></any-autocomplete>
                <p class="select-button-demo-state">
                  Country: <strong>{this.country ?? "none"}</strong> · Last query:{" "}
                  <strong>{this.lastQuery}</strong>
                </p>
              </div>
            ) : this.textId === "disabled" ? (
              <any-autocomplete
                options={FRAMEWORKS}
                disabled
                value="react"
                placeholder="Search a framework"
              ></any-autocomplete>
            ) : this.textId === "custom" ? (
              <any-autocomplete
                allowCustom
                placeholder="Type a value"
              ></any-autocomplete>
            ) : this.textId === "async" ? (
              <any-autocomplete
                options={this.asyncOptions}
                placeholder="Search a country"
                loading={this.loading}
                onAOnQuery={(event) =>
                  this.search((event as CustomEvent<{ query: string }>).detail.query)
                }
              ></any-autocomplete>
            ) : (
              <any-autocomplete
                options={FRAMEWORKS}
                placeholder="Search a framework"
              ></any-autocomplete>
            )}
          </div>
          <app-code code={this.code} selector="any-autocomplete"></app-code>
        </section>
      </Host>
    );
  }
}
