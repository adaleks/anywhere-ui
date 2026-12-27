import { Component, Host, Prop, State, h } from "@stencil/core";

const PLANS = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
];

@Component({
  tag: "radio-button-group-state",
  styleUrl: "radio-button-group-state.scss",
  shadow: false,
  scoped: true,
})
export class RadioButtonGroupState {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value = "pro";

  @State() disabled = false;

  @State() readonly = false;

  public code: any = {
    basic: `<any-radio-group name="plan" value="pro" disabled>
  <any-radio-button value="free" label="Free"></any-radio-button>
  <any-radio-button value="pro" label="Pro"></any-radio-button>
</any-radio-group>`,

    html: `<div class="full-card radio-button-group-state-demo">
  <any-checkbox id="plan-disabled" binary label="Disable the group"></any-checkbox>
  <any-checkbox id="plan-readonly" binary label="Read-only group"></any-checkbox>
  <any-radio-group id="plan" name="plan" value="pro">
    <div class="any-field-radiobutton">
      <any-radio-button value="free" label="Free"></any-radio-button>
    </div>
    <div class="any-field-radiobutton">
      <any-radio-button value="pro" label="Pro"></any-radio-button>
    </div>
    <div class="any-field-radiobutton">
      <any-radio-button value="team" label="Team"></any-radio-button>
    </div>
  </any-radio-group>
  <p id="plan-state"></p>
</div>`,

    javascript: `const group = document.querySelector("#plan");
const state = document.querySelector("#plan-state");
const render = () => {
  state.textContent = "Plan: " + group.value + " · disabled: " + group.disabled + " · readonly: " + group.readonly;
};
document.querySelector("#plan-disabled").addEventListener("valueChange", (event) => {
  group.disabled = event.detail.checked;
  render();
});
document.querySelector("#plan-readonly").addEventListener("valueChange", (event) => {
  group.readonly = event.detail.checked;
  render();
});
group.addEventListener("valueChange", render);
render();`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>disabled</code> on the group disables every radio button in it and leaves the
              group out of the form data; <code>readonly</code> keeps the selection while the radio
              buttons stay focusable. Both apply to all the radios, so no radio needs its own flag.
            </p>
          </app-docsectiontext>
          <div class="full-card radio-button-group-state-demo">
            <div class="radio-button-group-state-toggles">
              <any-checkbox
                binary
                label="Disable the group"
                checked={this.disabled}
                onValueChange={(event) => (this.disabled = event.detail.checked)}
              ></any-checkbox>
              <any-checkbox
                binary
                label="Read-only group"
                checked={this.readonly}
                onValueChange={(event) => (this.readonly = event.detail.checked)}
              ></any-checkbox>
            </div>
            <any-radio-group
              name="plan"
              value={this.value}
              disabled={this.disabled}
              readonly={this.readonly}
              onValueChange={(event) => (this.value = event.detail.value)}
            >
              {PLANS.map((plan) => (
                <div class="any-field-radiobutton">
                  <any-radio-button value={plan.value} label={plan.label}></any-radio-button>
                </div>
              ))}
            </any-radio-group>
            <p class="any-data-table-demo-state">
              Plan: {this.value} · disabled: {String(this.disabled)} · readonly: {String(this.readonly)}
            </p>
          </div>
          <app-code code={this.code} selector="radio-button-group-state"></app-code>
        </section>
      </Host>
    );
  }
}
