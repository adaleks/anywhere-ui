import {
  Component,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  h,
} from "@stencil/core";

interface PtSection {
  id: string;
  label: string;
  hint: string;
}

@Component({
  tag: "checkbox-pt-demo",
  styleUrl: "checkbox-pt-demo.scss",
  shadow: false,
  scoped: true,
})
export class CheckboxPtDemo {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() checked: boolean = false;

  @State() activeSection: string = "";

  @State() unstyled: boolean = false;

  @Event() valueChange!: EventEmitter<boolean>;

  readonly sections: PtSection[] = [
    { id: "root", label: "root", hint: "Component root" },
    { id: "input", label: "input", hint: "Native input" },
    { id: "box", label: "box", hint: "Visual box" },
    { id: "icon", label: "icon", hint: "Check icon" },
    { id: "label", label: "label", hint: "Text label" },
  ];

  code: any = {
    javascript: `
const checkbox = document.getElementById("checkboxPt");

checkbox.pt = {
  root: {
    style: {
      padding: "0.75rem",
      border: "1px solid var(--primaryColor)",
      borderRadius: "8px",
    },
  },
  box: ({ state }) => ({
    style: {
      borderRadius: state.checked ? "50%" : "6px",
      background: state.checked ? "var(--primaryColor)" : "transparent",
    },
  }),
  label: { style: { fontWeight: "600" } },
};
`,

    basic: `
<any-checkbox
  id="checkboxPt"
  label="Pass through checkbox"
></any-checkbox>
`,

    html: `
<div class="full-card flex justify-content-center">
  <any-checkbox id="checkboxPt" label="Pass through checkbox"></any-checkbox>
</div>
`,
  };

  handleValueChange(event: any) {
    this.checked = event.detail.checked;
  }

  private setActive(section: string) {
    this.activeSection = section;
  }

  private clearActive() {
    this.activeSection = "";
  }

  render() {
    const highlightClass = this.activeSection
      ? `pt-highlight-${this.activeSection}`
      : "";

    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The <i>pt</i> prop targets the semantic sections of a component.
              Hover a section name to highlight the matching DOM part; the
              preview itself is styled entirely through pass through options.
            </p>
          </app-docsectiontext>

          <div class="pt-layout">
            <div class="pt-preview full-card">
              <any-checkbox
                id="checkboxPt"
                class={highlightClass}
                label="Pass through checkbox"
                binary={true}
                unstyled={this.unstyled}
                pt={{
                  root: {
                    style: {
                      padding: "0.75rem",
                      border: "1px solid var(--primaryColor)",
                      borderRadius: "8px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    },
                  },
                  input: { style: { display: "none" } },
                  box: ({ state }) => ({
                    style: {
                      width: "1.25rem",
                      height: "1.25rem",
                      border: "1px solid var(--primaryColor)",
                      borderRadius: state.checked ? "50%" : "6px",
                      background: state.checked
                        ? "var(--primaryColor)"
                        : "transparent",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 150ms ease",
                    },
                  }),
                  label: { style: { fontWeight: "600" } },
                }}
                onValueChange={(event) => this.handleValueChange(event)}
              ></any-checkbox>
            </div>

            <aside class="pt-sections surface-card border-1 border-round p-3">
              <button
                type="button"
                class={{
                  "pt-unstyled-toggle": true,
                  "pt-unstyled-toggle--active": this.unstyled,
                }}
                onClick={() => (this.unstyled = !this.unstyled)}
              >
                Unstyled mode: {this.unstyled ? "on" : "off"}
              </button>
              <div class="pt-sections__title">PT sections</div>
              {this.sections.map((section) => (
                <button
                  type="button"
                  class={{
                    "pt-section": true,
                    "pt-section--active": this.activeSection === section.id,
                  }}
                  onMouseEnter={() => this.setActive(section.id)}
                  onMouseLeave={() => this.clearActive()}
                  onFocus={() => this.setActive(section.id)}
                  onBlur={() => this.clearActive()}
                >
                  <span class="pt-section__name">{section.label}</span>
                  <span class="pt-section__hint">{section.hint}</span>
                </button>
              ))}
            </aside>
          </div>

          <div class="pt-code">
            <div class="pt-code__header">
              <span class="pt-code__title">Pass Through</span>
              <span class="pt-code__meta">root · box · label</span>
            </div>
            <app-code code={this.code} selector="checkbox-pt-demo"></app-code>
          </div>
        </section>
      </Host>
    );
  }
}
