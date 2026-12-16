import { Component, Host, Prop, State, h } from "@stencil/core";

const PERIODS = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];

const STYLES = ["Bold", "Italic", "Underline"];

const ALIGNMENTS = [
  { icon: "fa-solid:align-left", value: "left" },
  { icon: "fa-solid:align-center", value: "center" },
  { icon: "fa-solid:align-right", value: "right" },
  { icon: "fa-solid:align-justify", value: "justify" },
];

const PLANS = [
  { name: "Free", price: "$0", value: "free" },
  { name: "Pro", price: "$12", value: "pro" },
  { name: "Team", price: "$49", value: "team", disabled: true },
];

const show = (value: any) =>
  value === null || value === undefined
    ? "none"
    : Array.isArray(value)
      ? value.length
        ? value.join(", ")
        : "none"
      : String(value);

@Component({
  tag: "select-button-demo",
  shadow: false,
  scoped: true,
})
export class SelectButtonDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() period: any = "week";
  @State() styles: any[] = ["Bold"];
  @State() alignment: any = "left";
  @State() plan: any = "pro";

  private get code(): any {
    if (this.textId === "multiple") {
      return {
        basic: `<any-select-button multiple aria-label="Text style"></any-select-button>`,
        html: `<div class="full-card">
  <any-select-button id="styles" multiple aria-label="Text style"></any-select-button>
  <p id="styles-state">Selected: Bold</p>
</div>`,
        javascript: `const select = document.querySelector("#styles");
const state = document.querySelector("#styles-state");
// Primitive options are their own label and value.
select.options = ["Bold", "Italic", "Underline"];
select.value = ["Bold"];
select.addEventListener("valueChange", (event) => {
  state.textContent = "Selected: " + (event.detail.value.join(", ") || "none");
});`,
      };
    }
    if (this.textId === "template") {
      return {
        basic: `<any-select-button option-label="name">
  <span slot="item"><b>#=item.name#</b> #=item.price#</span>
</any-select-button>`,
        html: `<div class="full-card select-button-demo-stack">
  <any-select-button id="alignment" aria-label="Text alignment" allow-empty="false"></any-select-button>
  <any-select-button id="plan" option-label="name" aria-label="Plan">
    <span slot="item"><b>#=item.name#</b>&nbsp;#=item.price#</span>
  </any-select-button>
  <p id="template-state">Alignment: left, plan: pro</p>
</div>`,
        javascript: `const alignment = document.querySelector("#alignment");
const plan = document.querySelector("#plan");
const state = document.querySelector("#template-state");
// An option without a label renders its icon only; the value becomes the accessible name.
alignment.options = [
  { icon: "fa-solid:align-left", value: "left" },
  { icon: "fa-solid:align-center", value: "center" },
  { icon: "fa-solid:align-right", value: "right" },
  { icon: "fa-solid:align-justify", value: "justify" },
];
alignment.value = "left";
plan.options = [
  { name: "Free", price: "$0", value: "free" },
  { name: "Pro", price: "$12", value: "pro" },
  { name: "Team", price: "$49", value: "team", disabled: true },
];
plan.value = "pro";
const render = () => {
  state.textContent = \`Alignment: \${alignment.value}, plan: \${plan.value ?? "none"}\`;
};
alignment.addEventListener("valueChange", render);
plan.addEventListener("valueChange", render);`,
      };
    }
    if (this.textId === "disabled") {
      return {
        basic: `<any-select-button disabled></any-select-button>`,
        html: `<div class="full-card select-button-demo-stack">
  <any-select-button id="disabled-group" disabled aria-label="Period (disabled)"></any-select-button>
  <any-select-button id="readonly-group" readonly aria-label="Period (read-only)"></any-select-button>
</div>`,
        javascript: `const options = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];
for (const id of ["#disabled-group", "#readonly-group"]) {
  const select = document.querySelector(id);
  select.options = options;
  select.value = "week";
}
// Disabled: no focus, clicks, keys or setFocus(). Read-only: focusable, but the value is fixed.`,
      };
    }
    return {
      basic: `<any-select-button aria-label="Period"></any-select-button>`,
      html: `<div class="full-card">
  <any-select-button id="period" aria-label="Period"></any-select-button>
  <p id="period-state">Selected: week</p>
</div>`,
      javascript: `const select = document.querySelector("#period");
const state = document.querySelector("#period-state");
select.options = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
  { label: "Month", value: "month" },
];
select.value = "week";
// Clicking the selected option clears it unless allowEmpty is false.
select.addEventListener("valueChange", (event) => {
  state.textContent = "Selected: " + (event.detail.value ?? "none");
});`,
    };
  }

  private describe() {
    switch (this.textId) {
      case "multiple":
        return (
          <p>
            With <code>multiple</code> several options can be on at once and <code>value</code>{" "}
            is an array. Options may also be plain strings, which are their own label and value.
          </p>
        );
      case "template":
        return (
          <p>
            An option's <code>icon</code> field (see <code>optionIcon</code>) adds an Iconify icon;
            without a label the button shows the icon only and the value is its accessible name.
            The <code>item</code> slot is a template for every option, with{" "}
            <code>#=item.field#</code> placeholders. A single option is disabled through its{" "}
            <code>disabled</code> field, and <code>allowEmpty="false"</code> keeps one option on.
          </p>
        );
      case "disabled":
        return (
          <p>
            <code>disabled</code> blocks focus, clicks, the keyboard and <code>setFocus()</code>.{" "}
            <code>readonly</code> keeps the options focusable but the selection cannot change.
          </p>
        );
      default:
        return (
          <p>
            SelectButton shows the <code>options</code> as a segmented group of toggle buttons.
            Clicking an option selects it, and clicking it again clears the value unless{" "}
            <code>allowEmpty</code> is false. Tab reaches the group once; the arrow keys, Home and
            End move between options, and Space or Enter toggles.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "multiple":
        return [
          <any-select-button
            multiple
            ariaLabel="Text style"
            options={STYLES}
            value={this.styles}
            onValueChange={(event) => (this.styles = event.detail.value)}
          ></any-select-button>,
          <p class="select-button-demo-state">Selected: {show(this.styles)}</p>,
        ];
      case "template":
        return [
          <any-select-button
            ariaLabel="Text alignment"
            allowEmpty={false}
            options={ALIGNMENTS}
            value={this.alignment}
            onValueChange={(event) => (this.alignment = event.detail.value)}
          ></any-select-button>,
          <any-select-button
            ariaLabel="Plan"
            optionLabel="name"
            options={PLANS}
            value={this.plan}
            onValueChange={(event) => (this.plan = event.detail.value)}
          >
            <span slot="item">
              <b>#=item.name#</b>&nbsp;#=item.price#
            </span>
          </any-select-button>,
          <p class="select-button-demo-state">
            Alignment: {show(this.alignment)}, plan: {show(this.plan)}
          </p>,
        ];
      case "disabled":
        return [
          <any-select-button
            disabled
            ariaLabel="Period (disabled)"
            options={PERIODS}
            value="week"
          ></any-select-button>,
          <any-select-button
            readonly
            ariaLabel="Period (read-only)"
            options={PERIODS}
            value="week"
          ></any-select-button>,
          <p class="select-button-demo-state">Disabled and read-only: week</p>,
        ];
      default:
        return [
          <any-select-button
            ariaLabel="Period"
            options={PERIODS}
            value={this.period}
            onValueChange={(event) => (this.period = event.detail.value)}
          ></any-select-button>,
          <p class="select-button-demo-state">Selected: {show(this.period)}</p>,
        ];
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          <div class="full-card select-button-demo-stack">{this.renderDemo()}</div>
          <app-code code={this.code} selector="any-select-button"></app-code>
        </section>
      </Host>
    );
  }
}
