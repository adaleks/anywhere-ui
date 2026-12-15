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

  private timer: number;

  private get code(): any {
    const tag = `<any-autocomplete`;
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
            {this.textId === "disabled" ? (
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
