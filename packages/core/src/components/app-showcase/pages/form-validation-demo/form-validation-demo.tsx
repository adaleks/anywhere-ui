import { Component, Host, Prop, h } from "@stencil/core";
import { getRoutePath } from "../../../../app/navigation.js";

const FORM_OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
];

@Component({
  tag: "form-validation-demo",
  styleUrl: "form-validation-demo.scss",
  shadow: false,
  scoped: true,
})
export class FormValidationDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  private get route(): string {
    return getRoutePath().replace(/^\/+/, "").split("/")[0] || "input-text";
  }

  private get tag(): string {
    const tags: Record<string, string> = {
      textarea: "any-input-textarea",
      "input-text": "any-input-text",
      "input-number": "any-input-number",
      "input-switch": "any-input-switch",
      "date-picker": "any-date-picker",
      // the group is the form control: required, invalid and helperText apply to all radios
      "radio-button": "any-radio-group",
      "input-textarea": "any-input-textarea",
      dropdown: "any-dropdown",
      multiselect: "any-multiselect",
      checkbox: "any-checkbox",
      autocomplete: "any-autocomplete",
    };
    return tags[this.route] || `any-${this.route}`;
  }

  private get helper(): string {
    return ["any-checkbox", "any-radio-group", "any-listbox", "any-select-button", "any-toggle-button"].includes(this.tag)
      ? "This field is required"
      : "This value is not valid";
  }

  private get controlProps(): any {
    switch (this.tag) {
      case "any-input-text":
        return { value: "Ada Lovelace", placeholder: "Enter your name" };
      case "any-input-textarea":
        return { value: "A short note", placeholder: "Write a note" };
      case "any-input-number":
        return { value: 42 };
      case "any-dropdown":
        return {
          options: FORM_OPTIONS,
          value: "react",
          placeholder: "Select a framework",
        };
      case "any-multiselect":
        return {
          options: FORM_OPTIONS,
          value: ["react"],
          placeholder: "Select frameworks",
        };
      case "any-autocomplete":
        return {
          options: FORM_OPTIONS,
          value: "react",
          placeholder: "Search a framework",
        };
      case "any-password":
        return { value: "abc", placeholder: "Password", toggleMask: true };
      case "any-input-mask":
        return { mask: "(999) 999-9999", value: "555123", autoClear: false, placeholder: "(555) 123-4567" };
      case "any-input-otp":
        return { length: 6, integerOnly: true, value: "123" };
      case "any-rating":
        return { value: 2 };
      case "any-date-picker":
        return { value: new Date(2024, 5, 10), placeholder: "Select a date" };
      case "any-checkbox":
        return { label: "Accept the terms" };
      case "any-radio-group":
        return { name: "delivery", required: true };
      case "any-listbox":
        return { options: FORM_OPTIONS, ariaLabel: "Framework", required: true };
      case "any-input-switch":
        return { checked: true };
      case "any-select-button":
        return { options: FORM_OPTIONS.slice(0, 3), ariaLabel: "Framework", required: true };
      case "any-toggle-button":
        return { checkedLabel: "Terms accepted", uncheckedLabel: "Accept the terms", required: true };
      case "any-slider":
        return { value: 90, ariaLabel: "Budget share", tooltip: "always", valueFormat: (value: number) => `${value}%` };
      default:
        return {};
    }
  }

  private get codeSetup(): string {
    switch (this.tag) {
      case "any-input-text":
        return 'field.value = "Ada Lovelace";';
      case "any-input-textarea":
        return 'field.value = "A short note";';
      case "any-input-number":
        return "field.value = 42;";
      case "any-dropdown":
        return `field.options = ${JSON.stringify(FORM_OPTIONS)};
field.value = "react";`;
      case "any-multiselect":
        return `field.options = ${JSON.stringify(FORM_OPTIONS)};
field.value = ["react"];`;
      case "any-autocomplete":
        return `field.options = ${JSON.stringify(FORM_OPTIONS)};
field.value = "react";`;
      case "any-password":
        return `field.value = "abc";
field.toggleMask = true;
field.addEventListener("valueChange", (event) => {
  field.invalid = event.detail.length < 8;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-input-mask":
        return `field.mask = "(999) 999-9999";
field.autoClear = false;
field.value = "555123";
field.addEventListener("valueChange", (event) => {
  // the formatted value is complete at 14 characters
  field.invalid = (event.detail ?? "").length < 14;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-rating":
        return `field.value = 2;
field.addEventListener("valueChange", (event) => {
  field.invalid = (event.detail ?? 0) < 3;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-input-otp":
        return `field.length = 6;
field.integerOnly = true;
field.value = "123";
field.addEventListener("valueChange", (event) => {
  field.invalid = (event.detail ?? "").length < 6;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-date-picker":
        return "field.value = new Date(2024, 5, 10);";
      case "any-checkbox":
        return 'field.label = "Accept the terms";';
      case "any-radio-group":
        return `field.addEventListener("valueChange", (event) => {
  field.invalid = event.detail.value === undefined;
  field.helperText = field.invalid ? "${this.helper}" : "Delivery: " + event.detail.value;
});`;
      case "any-listbox":
        return `field.options = ${JSON.stringify(FORM_OPTIONS)};
field.ariaLabel = "Framework";
field.required = true;
field.addEventListener("valueChange", (event) => {
  field.invalid = event.detail.value == null;
  field.helperText = field.invalid ? "${this.helper}" : "Selected: " + event.detail.value;
});`;
      case "any-input-switch":
        return "field.checked = true;";
      case "any-select-button":
        return `field.options = ${JSON.stringify(FORM_OPTIONS.slice(0, 3))};
field.ariaLabel = "Framework";
field.required = true;
field.addEventListener("valueChange", (event) => {
  field.invalid = event.detail.value === null;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-slider":
        return `field.value = 90;
field.ariaLabel = "Budget share";
field.tooltip = "always";
field.valueFormat = (value) => value + "%";
field.addEventListener("valueChange", (event) => {
  field.invalid = event.detail.value > 80;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      case "any-toggle-button":
        return `field.checkedLabel = "Terms accepted";
field.uncheckedLabel = "Accept the terms";
field.required = true;
field.addEventListener("valueChange", (event) => {
  field.invalid = !event.detail.checked;
  field.helperText = field.invalid ? "${this.helper}" : "";
});`;
      default:
        return "";
    }
  }

  /** Children of the control: the radio group holds its radio buttons. */
  private get children(): { value: string; label: string }[] {
    return this.tag === "any-radio-group"
      ? [
          { value: "standard", label: "Standard delivery" },
          { value: "express", label: "Express delivery" },
          { value: "pickup", label: "Store pickup" },
        ]
      : [];
  }

  private get demoCode(): any {
    const tag = this.tag;
    const attrs = this.tag === "any-radio-group" ? ' name="delivery" required' : "";
    const children = this.children
      .map((child) => `\n    <div class="any-field-radiobutton">\n      <any-radio-button value="${child.value}" label="${child.label}"></any-radio-button>\n    </div>`)
      .join("");
    return {
      basic: `<${tag} invalid helper-text="${this.helper}"></${tag}>`,
      html: `<div class="full-card">
  <${tag}${attrs} invalid helper-text="${this.helper}">${children}${children ? "\n  " : ""}</${tag}>
</div>`,
      javascript: `const field = document.querySelector("${tag}");
field.invalid = true;
field.helperText = "${this.helper}";
${this.codeSetup}`,
    };
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.tag === "any-radio-group" ? (
              <p>
                The group is the form control: <code>required</code>, <code>invalid</code> and{" "}
                <code>helperText</code> apply to all its radio buttons. The group receives{" "}
                <code>aria-invalid="true"</code> and the message as <code>aria-description</code>.
              </p>
            ) : (
              <p>
                Use <code>invalid</code> together with <code>helperText</code> to
                show a validation message below the control. The message is wired
                through <code>aria-describedby</code> and the control receives{" "}
                <code>aria-invalid="true"</code>.
              </p>
            )}
          </app-docsectiontext>
          <div class="full-card">
            {h(
              this.tag,
              {
                ...this.controlProps,
                invalid: true,
                helperText: this.helper,
              },
              this.children.map((child) => (
                <div class="any-field-radiobutton">
                  <any-radio-button value={child.value} label={child.label}></any-radio-button>
                </div>
              ))
            )}
          </div>
          <app-code code={this.demoCode} selector={this.tag}></app-code>
        </section>
      </Host>
    );
  }
}
