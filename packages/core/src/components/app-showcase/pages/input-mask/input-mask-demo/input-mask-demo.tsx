import { Component, Host, Prop, State, h } from "@stencil/core";

/** The masks of the "Mask patterns" section. */
const PATTERNS = [
  { id: "date", label: "Date", mask: "99/99/9999", slotChar: "mm/dd/yyyy", placeholder: "mm/dd/yyyy" },
  { id: "serial", label: "Serial number", mask: "a*-999-a999", slotChar: "_", placeholder: "ab-123-c456" },
  { id: "extension", label: "Phone with extension", mask: "(999) 999-9999? x99999", slotChar: "_", placeholder: "(555) 123-4567 x12" },
];

const VALUE_OPTIONS = [
  { label: "Formatted", value: "formatted" },
  { label: "Unmasked", value: "unmasked" },
];

@Component({
  tag: "input-mask-demo",
  shadow: false,
  scoped: true,
})
export class InputMaskDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  @State() value: string = null;
  @State() completed = 0;
  /** mask section: the value of each pattern */
  @State() patternValues: Record<string, string> = {};
  /** unmask section */
  @State() valueForm: "formatted" | "unmasked" = "formatted";
  /** incomplete section */
  @State() clearedValue: string = null;
  @State() keptValue: string = null;
  @State() validity = "Not checked yet";

  private get code(): any {
    switch (this.textId) {
      case "mask":
        return {
          basic: `<any-input-mask mask="99/99/9999" slot-char="mm/dd/yyyy"></any-input-mask>`,
          html: `<div class="full-card input-mask-demo-grid">
  <label for="date">Date</label>
  <any-input-mask id="date" mask="99/99/9999" slot-char="mm/dd/yyyy" placeholder="mm/dd/yyyy" autocomplete="bday"></any-input-mask>

  <label for="serial">Serial number</label>
  <any-input-mask id="serial" mask="a*-999-a999" placeholder="ab-123-c456"></any-input-mask>

  <label for="extension">Phone with extension</label>
  <any-input-mask id="extension" mask="(999) 999-9999? x99999" placeholder="(555) 123-4567 x12"></any-input-mask>
</div>
<p id="state" class="input-mask-demo-state"></p>`,
          javascript: `const state = document.getElementById("state");
const fields = document.querySelectorAll(".input-mask-demo-grid any-input-mask");

// 9 is a digit, a a letter, * a letter or a digit; the tokens after ? are optional
fields.forEach((field) => {
  field.addEventListener("valueChange", () => {
    state.textContent = [...fields].map((each) => \`\${each.id}: \${each.value ?? "empty"}\`).join(", ");
  });
});`,
        };
      case "unmask":
        return {
          basic: `<any-input-mask mask="9999 9999 9999 9999" unmask></any-input-mask>`,
          html: `<div class="full-card input-mask-demo-panel">
  <any-select-button id="form" aria-label="Value" allow-empty="false"></any-select-button>
  <label for="card">Card number</label>
  <any-input-mask id="card" name="card" mask="9999 9999 9999 9999" placeholder="1234 5678 9012 3456" autocomplete="cc-number"></any-input-mask>
  <p id="state" class="input-mask-demo-state"></p>
</div>`,
          javascript: `const form = document.getElementById("form");
const card = document.getElementById("card");
const state = document.getElementById("state");

form.options = [
  { label: "Formatted", value: "formatted" },
  { label: "Unmasked", value: "unmasked" },
];
form.value = "formatted";
form.addEventListener("valueChange", (event) => {
  // value, valueChange and the form value hold only the digits with unmask
  card.unmask = event.detail.value === "unmasked";
});

card.addEventListener("valueChange", (event) => {
  state.textContent = \`value: \${JSON.stringify(event.detail)}\`;
});
card.addEventListener("aOnComplete", (event) => {
  state.textContent += \` (complete: \${event.detail.value})\`;
});`,
        };
      case "incomplete":
        return {
          basic: `<any-input-mask mask="999-999" auto-clear="false"></any-input-mask>`,
          html: `<form id="voucher-form" class="full-card input-mask-demo-grid" novalidate>
  <label for="cleared">autoClear (default)</label>
  <any-input-mask id="cleared" name="cleared" mask="999-999" placeholder="123-456"></any-input-mask>

  <label for="kept">autoClear off</label>
  <any-input-mask id="kept" name="kept" mask="999-999" auto-clear="false" placeholder="123-456"></any-input-mask>

  <any-button type="submit" label="Check the form"></any-button>
</form>
<p id="state" class="input-mask-demo-state"></p>`,
          javascript: `const form = document.getElementById("voucher-form");
const kept = document.getElementById("kept");
const state = document.getElementById("state");

// an incomplete mask is reported to the form as not matching the format (:invalid)
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const invalid = [...form.querySelectorAll("any-input-mask:invalid")].map((field) => field.id);
  state.textContent = invalid.length
    ? \`kept: \${kept.value}. Not valid: \${invalid.join(", ")}\`
    : "The form is valid";
});`,
        };
      case "disabled":
        return {
          basic: `<any-input-mask mask="(999) 999-9999" value="5551234567" disabled></any-input-mask>`,
          html: `<div class="full-card input-mask-demo-grid">
  <label for="disabled-phone">Disabled</label>
  <any-input-mask id="disabled-phone" mask="(999) 999-9999" value="5551234567" disabled></any-input-mask>

  <label for="readonly-phone">Read only</label>
  <any-input-mask id="readonly-phone" mask="(999) 999-9999" value="5551234567" readonly></any-input-mask>
</div>`,
          javascript: `const disabled = document.getElementById("disabled-phone");
const readonly = document.getElementById("readonly-phone");

// a disabled field takes no typing and is left out of the form; a read-only one is submitted
console.log(disabled.value, readonly.value); // "(555) 123-4567" "(555) 123-4567"`,
        };
      default:
        return {
          basic: `<any-input-mask mask="(999) 999-9999"></any-input-mask>`,
          html: `<div class="full-card input-mask-demo-panel">
  <label for="phone">Phone</label>
  <any-input-mask id="phone" name="phone" mask="(999) 999-9999" placeholder="(555) 123-4567" autocomplete="tel-national"></any-input-mask>
  <p id="state" class="input-mask-demo-state">Value: empty</p>
</div>`,
          javascript: `const phone = document.getElementById("phone");
const state = document.getElementById("state");
let completed = 0;

phone.addEventListener("valueChange", (event) => {
  state.textContent = \`Value: \${event.detail ?? "empty"}, completed \${completed} times\`;
});
phone.addEventListener("aOnComplete", (event) => {
  completed += 1;
  state.textContent = \`Value: \${event.detail.value}, completed \${completed} times\`;
});`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "mask":
        return [
          <div class="full-card input-mask-demo-grid">
            {PATTERNS.map((pattern) => [
              <label htmlFor={`input-mask-${pattern.id}`}>{pattern.label}</label>,
              <any-input-mask
                id={`input-mask-${pattern.id}`}
                mask={pattern.mask}
                slotChar={pattern.slotChar}
                placeholder={pattern.placeholder}
                value={this.patternValues[pattern.id] ?? null}
                onValueChange={(event: CustomEvent<string | null>) =>
                  (this.patternValues = { ...this.patternValues, [pattern.id]: event.detail })
                }
              ></any-input-mask>,
            ])}
          </div>,
          <p class="input-mask-demo-state">
            {PATTERNS.map((pattern) => `${pattern.label}: ${this.patternValues[pattern.id] ?? "empty"}`).join(", ")}
          </p>,
        ];
      case "unmask":
        return (
          <div class="full-card input-mask-demo-panel">
            <any-select-button
              ariaLabel="Value"
              options={VALUE_OPTIONS}
              value={this.valueForm}
              allowEmpty={false}
              onValueChange={(event: CustomEvent<{ value: "formatted" | "unmasked" }>) => (this.valueForm = event.detail.value)}
            ></any-select-button>
            <div class="input-mask-demo-field">
              <label htmlFor="input-mask-card">Card number</label>
              <any-input-mask
                id="input-mask-card"
                name="card"
                mask="9999 9999 9999 9999"
                placeholder="1234 5678 9012 3456"
                autocomplete="cc-number"
                unmask={this.valueForm === "unmasked"}
                value={this.value}
                onValueChange={(event: CustomEvent<string | null>) => (this.value = event.detail)}
                onAOnComplete={() => (this.completed += 1)}
              ></any-input-mask>
            </div>
            <p class="input-mask-demo-state">
              value: <strong>{JSON.stringify(this.value)}</strong>, completed {this.completed} times
            </p>
          </div>
        );
      case "incomplete":
        return [
          <form
            class="full-card input-mask-demo-grid"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.target as HTMLFormElement;
              const invalid = Array.from(form.querySelectorAll("any-input-mask:invalid")).map((field) =>
                field.id.replace("input-mask-", ""),
              );
              this.validity = invalid.length ? `Not valid: ${invalid.join(", ")} (incomplete)` : "The form is valid";
            }}
          >
            <label htmlFor="input-mask-cleared">autoClear (default)</label>
            <any-input-mask
              id="input-mask-cleared"
              name="cleared"
              mask="999-999"
              placeholder="123-456"
              value={this.clearedValue}
              onValueChange={(event: CustomEvent<string | null>) => (this.clearedValue = event.detail)}
            ></any-input-mask>
            <label htmlFor="input-mask-kept">autoClear off</label>
            <any-input-mask
              id="input-mask-kept"
              name="kept"
              mask="999-999"
              autoClear={false}
              placeholder="123-456"
              value={this.keptValue}
              onValueChange={(event: CustomEvent<string | null>) => (this.keptValue = event.detail)}
            ></any-input-mask>
            <any-button type="submit" label="Check the form"></any-button>
          </form>,
          <p class="input-mask-demo-state">
            autoClear: {this.clearedValue ?? "empty"}, autoClear off: {this.keptValue ?? "empty"}. {this.validity}
          </p>,
        ];
      case "disabled":
        return (
          <div class="full-card input-mask-demo-grid">
            <label htmlFor="input-mask-disabled">Disabled</label>
            <any-input-mask id="input-mask-disabled" mask="(999) 999-9999" value="5551234567" disabled></any-input-mask>
            <label htmlFor="input-mask-readonly">Read only</label>
            <any-input-mask id="input-mask-readonly" mask="(999) 999-9999" value="5551234567" readonly></any-input-mask>
          </div>
        );
      default:
        return (
          <div class="full-card input-mask-demo-panel">
            <div class="input-mask-demo-field">
              <label htmlFor="input-mask-phone">Phone</label>
              <any-input-mask
                id="input-mask-phone"
                name="phone"
                mask="(999) 999-9999"
                placeholder="(555) 123-4567"
                autocomplete="tel-national"
                value={this.value}
                onValueChange={(event: CustomEvent<string | null>) => (this.value = event.detail)}
                onAOnComplete={() => (this.completed += 1)}
              ></any-input-mask>
            </div>
            <p class="input-mask-demo-state">
              Value: <strong>{this.value ?? "empty"}</strong>, completed {this.completed} times
            </p>
          </div>
        );
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          {this.renderDemo()}
          <app-code code={this.code} selector="any-input-mask"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "mask":
        return (
          <p>
            In <code>mask</code>, <code>9</code> is a digit, <code>a</code> a letter and <code>*</code> a letter or a
            digit; every other character is typed by the field. Tokens after <code>?</code> are optional, and a longer{" "}
            <code>slotChar</code> such as <code>mm/dd/yyyy</code> fills each empty place with its own character.
          </p>
        );
      case "unmask":
        return (
          <p>
            <code>value</code> holds the formatted text up to the last typed character; with <code>unmask</code> it holds
            only the typed characters, in <code>valueChange</code> and in the form too. <code>aOnComplete</code> fires
            when the last required place is filled. A paste of formatted or spaced text keeps what fits.
          </p>
        );
      case "incomplete":
        return (
          <p>
            With <code>autoClear</code> (the default) an incomplete value is emptied when the field loses the focus. With{" "}
            <code>autoClear</code> off it stays, and the field reports it to the form as not matching the format, with the
            browser's own message; <code>required</code> reports an empty field.
          </p>
        );
      case "disabled":
        return (
          <p>
            A <code>disabled</code> field takes no typing, paste or focus and is left out of the form; a{" "}
            <code>readonly</code> one shows and submits its value but cannot be changed.
          </p>
        );
      default:
        return (
          <p>
            InputMask takes its input in a fixed format: while it has the focus it shows the whole mask, types the
            literals itself and leaves out the characters that do not fit. An all-digit mask opens the numeric keyboard on
            phones.
          </p>
        );
    }
  }
}
