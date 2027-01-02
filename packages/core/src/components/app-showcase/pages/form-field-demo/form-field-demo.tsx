import { Component, Host, Prop, State, h } from "@stencil/core";
import { getRoutePath } from "../../../../app/navigation.js";

const FRAMEWORKS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];

const VARIANTS = ["over", "on", "in"] as const;
const ANIMATIONS = ["slide", "fade", "none"].map((value) => ({ label: value, value }));

interface FieldSample {
  tag: string;
  label: string;
  icon: string;
  /** The props a field needs to work; the code tabs set them too. */
  props?: Record<string, any>;
  /** The value of the icon demo. */
  value: any;
  /** A unit after the text instead of the clear button. */
  unit?: string;
}

const SAMPLES: Record<string, FieldSample> = {
  "input-text": { tag: "any-input-text", label: "City", icon: "fa-solid:map-marker-alt", value: "Belgrade" },
  "input-number": { tag: "any-input-number", label: "Weight", icon: "fa-solid:weight-hanging", value: 42, unit: "kg" },
  textarea: { tag: "any-input-textarea", label: "Message", icon: "", props: { rows: 3 }, value: "" },
  password: { tag: "any-password", label: "Password", icon: "fa-solid:lock", props: { toggleMask: true }, value: "correct horse" },
  "input-mask": { tag: "any-input-mask", label: "Phone", icon: "fa-solid:phone", props: { mask: "(999) 999-9999" }, value: "(555) 123-4567" },
  autocomplete: { tag: "any-autocomplete", label: "Framework", icon: "fa-solid:search", props: { options: FRAMEWORKS }, value: "vue" },
  "date-picker": { tag: "any-date-picker", label: "Departure", icon: "fa-solid:plane", value: "2026-06-10" },
  dropdown: { tag: "any-dropdown", label: "Framework", icon: "fa-solid:code", props: { options: FRAMEWORKS }, value: "react" },
  multiselect: { tag: "any-multiselect", label: "Frameworks", icon: "fa-solid:code", props: { options: FRAMEWORKS }, value: ["react", "vue"] },
};

/** The floating label and the icons inside the box, on the page of every form field (#431). */
@Component({
  tag: "form-field-demo",
  styleUrl: "form-field-demo.scss",
  shadow: false,
  scoped: true,
})
export class FormFieldDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** Undefined until the field changes: the state line then shows the sample's value. */
  @State() current: any;
  @State() animation: "slide" | "fade" | "none" = "slide";
  @State() duration = 200;

  private field?: any;

  private get sample(): FieldSample {
    const route = getRoutePath().replace(/^\/+/, "").split("/")[0];
    return SAMPLES[route] ?? SAMPLES["input-text"];
  }

  private get setup(): string {
    const { props = {} } = this.sample;
    return Object.entries(props)
      .map(([name, value]) => `  field.${name} = ${JSON.stringify(value)};\n`)
      .join("");
  }

  private get floatCode() {
    const { tag, label } = this.sample;
    const fields = VARIANTS.map((variant) => `<${tag} label="${label}" float-label="${variant}"></${tag}>`);
    return {
      basic: `\n${fields[0]}\n`,
      html: `
<div class="full-card flex flex-wrap justify-content-center gap-4" style="padding-top: 1.25rem">
${fields.map((field) => `  ${field.replace(">", ' style="width: 18rem">')}`).join("\n")}
</div>
`,
      javascript: `
document.querySelectorAll("${tag}").forEach((field) => {
${this.setup}  field.floatLabelAnimation = "slide"; // or "fade", "none"
  field.style.setProperty("--anyFieldLabelDuration", "300ms");
  field.addEventListener("valueChange", () => {
    console.log(field.floatLabel, field.value);
  });
});
`,
    };
  }

  private get iconCode() {
    const { tag, label, icon, unit, value } = this.sample;
    const start = `<i slot="fieldStart" class="iconify" data-icon="${icon}"></i>`;
    const end = unit
      ? `<span slot="fieldEnd">${unit}</span>`
      : `<button id="clear" slot="fieldEnd" type="button" aria-label="Clear">×</button>`;
    return {
      basic: `
<${tag} label="${label}" float-label="on">
  ${start}
</${tag}>
`,
      html: `
<div class="full-card flex justify-content-center">
  <${tag} id="field" label="${label}" float-label="on" style="width: 18rem">
    ${start}
    ${end}
  </${tag}>
</div>
<p id="state"></p>
`,
      javascript: `
const field = document.getElementById("field");
const state = document.getElementById("state");
${this.setup.replace(/^ {2}/gm, "")}field.value = ${JSON.stringify(value)};

field.addEventListener("valueChange", () => {
  state.textContent = "Value: " + JSON.stringify(field.value);
});
${
  unit
    ? ""
    : `
document.getElementById("clear").addEventListener("click", () => {
  field.value = ${this.emptyValue};
  state.textContent = "Value: empty";
});
`
}`,
    };
  }

  private get emptyValue(): string {
    return Array.isArray(this.sample.value) ? "[]" : "null";
  }

  private clear() {
    const empty = Array.isArray(this.sample.value) ? [] : null;
    this.field.value = empty;
    this.current = empty;
  }

  private stateText(): string {
    const value = this.current === undefined ? this.sample.value : this.current;
    const empty = value === null || value === "" || (Array.isArray(value) && !value.length);
    return empty ? "empty" : typeof value === "string" ? value : JSON.stringify(value);
  }

  private renderFloatLabels() {
    const { tag: Tag, label, props } = this.sample;
    return (
      <div class="full-card">
        <div class="flex flex-wrap justify-content-center align-items-center gap-3">
          <any-select-button
            options={ANIMATIONS}
            optionLabel="label"
            optionValue="value"
            value={this.animation}
            onValueChange={(event: CustomEvent) => event.detail.value && (this.animation = event.detail.value)}
          ></any-select-button>
          <any-slider
            class="form-field-demo-duration"
            aria-label="Duration"
            min={100}
            max={1000}
            step={50}
            value={this.duration}
            onValueChange={(event: CustomEvent) => (this.duration = event.detail.value)}
          ></any-slider>
          <small>{this.duration} ms</small>
        </div>
        <div
          class="flex flex-wrap justify-content-center gap-4 form-field-demo-variants"
          style={{ "--anyFieldLabelDuration": `${this.duration}ms` }}
        >
          {VARIANTS.map((variant) => (
            <div class="form-field-demo-field">
              <Tag {...props} label={label} floatLabel={variant} floatLabelAnimation={this.animation} data-variant={variant}></Tag>
              <small>{variant}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }

  private renderIcons() {
    const { tag: Tag, label, icon, props, unit, value } = this.sample;
    return (
      <div class="full-card">
        <div class="flex justify-content-center">
          <div class="form-field-demo-field">
            <Tag
              {...props}
              ref={(el: any) => {
                // the field owns its value: a render of the demo must not put the sample back
                if (el && el !== this.field) {
                  this.field = el;
                  el.value = value;
                }
              }}
              label={label}
              floatLabel="on"
              onValueChange={() => (this.current = this.field.value)}
            >
              <i slot="fieldStart" class="iconify" data-icon={icon}></i>
              {unit ? (
                <span slot="fieldEnd">{unit}</span>
              ) : (
                <button slot="fieldEnd" type="button" aria-label="Clear" class="form-field-demo-clear" onClick={() => this.clear()}>
                  ×
                </button>
              )}
            </Tag>
          </div>
        </div>
        <p class="text-center mt-3" aria-live="polite">
          Value: {this.stateText()}
        </p>
      </div>
    );
  }

  render() {
    const icons = this.textId === "field-icons";
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {icons ? (
              <p>
                The <code>fieldStart</code> and <code>fieldEnd</code> slots put an icon, a short text or a button inside the
                box. An icon lets a click through to the field; a button keeps its own click. Content wider than 2.5rem
                takes its room from <code>--anyFieldStartWidth</code> and <code>--anyFieldEndWidth</code>.
              </p>
            ) : (
              <p>
                With <code>floatLabel</code> the label rests in the empty field and moves out of the way on focus or once
                there is a value: <code>over</code> the box, <code>on</code> its border or <code>in</code> a taller box. A
                placeholder shows only while the label is out of its way. <code>floatLabelAnimation</code> picks the
                movement (<code>slide</code>, <code>fade</code> or <code>none</code>), <code>--anyFieldLabelDuration</code> and{" "}
                <code>--anyFieldLabelEasing</code> tune it; with reduced motion the label fades instead of sliding.
              </p>
            )}
          </app-docsectiontext>
          {icons ? this.renderIcons() : this.renderFloatLabels()}
          <app-code code={icons ? this.iconCode : this.floatCode} selector={`${this.textId}-code`}></app-code>
        </section>
      </Host>
    );
  }
}
