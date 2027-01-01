import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "fieldset-demo",
  shadow: false,
  scoped: true,
})
export class FieldsetDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** toggleable section */
  @State() collapsed = false;

  /** controlled section */
  @State() billingSame = true;

  private get code(): any {
    switch (this.textId) {
      case "toggleable":
        return {
          basic: `<any-fieldset legend="Delivery notes" toggleable></any-fieldset>`,
          html: `<div class="full-card fieldset-demo-center">
  <any-fieldset id="fieldset" class="fieldset-demo-fieldset" legend="Delivery notes" toggleable>
    <any-input-text label="Floor and door" placeholder="3rd floor, door 12"></any-input-text>
    <any-input-text label="Intercom code" placeholder="1234"></any-input-text>
  </any-fieldset>
  <p id="state" class="fieldset-demo-state">Expanded</p>
</div>`,
          javascript: `const fieldset = document.getElementById("fieldset");
const state = document.getElementById("state");

// the legend is a button; collapsedChange reports what the user did
fieldset.addEventListener("collapsedChange", (event) => {
  state.textContent = event.detail ? "Collapsed" : "Expanded";
});`,
        };
      case "legend":
        return {
          basic: `<any-fieldset>
  <span slot="legend">Payment</span>
</any-fieldset>`,
          html: `<div class="full-card fieldset-demo-center">
  <any-fieldset class="fieldset-demo-fieldset" toggleable>
    <span slot="legend" class="fieldset-demo-legend">
      <i class="iconify" data-icon="fa-solid:credit-card" aria-hidden="true"></i>
      Payment
      <any-tag value="Secure" severity="success"></any-tag>
    </span>
    <any-input-text label="Card number" placeholder="4242 4242 4242 4242"></any-input-text>
    <any-input-text label="Name on card" placeholder="Ada Lovelace"></any-input-text>
  </any-fieldset>
</div>`,
          javascript: `// The legend slot takes markup; the fieldset is named by its text ("Payment Secure").
const fieldset = document.querySelector("any-fieldset");
const native = fieldset.shadowRoot.querySelector("fieldset");
console.log(native.querySelector("legend").textContent);`,
        };
      case "controlled":
        return {
          basic: `<any-fieldset legend="Billing address" toggleable collapsed></any-fieldset>`,
          html: `<div class="full-card fieldset-demo-center">
  <any-checkbox id="same" label="Billing address is the shipping address" checked></any-checkbox>
  <any-fieldset id="billing" class="fieldset-demo-fieldset" legend="Billing address" toggleable collapsed>
    <any-input-text label="Street" placeholder="Knez Mihailova 1"></any-input-text>
    <any-input-text label="City" placeholder="Belgrade"></any-input-text>
  </any-fieldset>
  <p id="state" class="fieldset-demo-state">collapsed: true</p>
</div>`,
          javascript: `const same = document.getElementById("same");
const billing = document.getElementById("billing");
const state = document.getElementById("state");
const show = () => (state.textContent = \`collapsed: \${billing.collapsed}\`);

// the app sets collapsed; the legend button and toggle() still work
same.addEventListener("valueChange", (event) => {
  billing.collapsed = event.detail.checked;
  show();
});
billing.addEventListener("collapsedChange", show);`,
        };
      default:
        return {
          basic: `<any-fieldset legend="Legend">
  <p>Content</p>
</any-fieldset>`,
          html: `<div class="full-card fieldset-demo-center">
  <any-fieldset class="fieldset-demo-fieldset" legend="Shipping address">
    <any-input-text label="Street" placeholder="Knez Mihailova 1"></any-input-text>
    <any-input-text label="City" placeholder="Belgrade"></any-input-text>
  </any-fieldset>
</div>`,
          javascript: `// legend is plain text; a native <fieldset> names the group after it.
const fieldset = document.createElement("any-fieldset");
fieldset.legend = "Shipping address";
const street = document.createElement("any-input-text");
street.label = "Street";
fieldset.append(street);
document.querySelector(".fieldset-demo-center").append(fieldset);`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "toggleable":
        return (
          <div class="full-card fieldset-demo-center">
            <any-fieldset
              class="fieldset-demo-fieldset"
              legend="Delivery notes"
              toggleable
              collapsed={this.collapsed}
              onCollapsedChange={(event: CustomEvent<boolean>) => (this.collapsed = event.detail)}
            >
              <any-input-text label="Floor and door" placeholder="3rd floor, door 12"></any-input-text>
              <any-input-text label="Intercom code" placeholder="1234"></any-input-text>
            </any-fieldset>
            <p class="fieldset-demo-state">{this.collapsed ? "Collapsed" : "Expanded"}</p>
          </div>
        );
      case "legend":
        return (
          <div class="full-card fieldset-demo-center">
            <any-fieldset class="fieldset-demo-fieldset" toggleable>
              <span slot="legend" class="fieldset-demo-legend">
                <i class="iconify" data-icon="fa-solid:credit-card" aria-hidden="true"></i>
                Payment
                <any-tag value="Secure" severity="success"></any-tag>
              </span>
              <any-input-text label="Card number" placeholder="4242 4242 4242 4242"></any-input-text>
              <any-input-text label="Name on card" placeholder="Ada Lovelace"></any-input-text>
            </any-fieldset>
          </div>
        );
      case "controlled":
        return (
          <div class="full-card fieldset-demo-center">
            <any-checkbox
              label="Billing address is the shipping address"
              checked={this.billingSame}
              onValueChange={(event: CustomEvent<{ checked: boolean }>) => (this.billingSame = event.detail.checked)}
            ></any-checkbox>
            <any-fieldset
              class="fieldset-demo-fieldset"
              legend="Billing address"
              toggleable
              collapsed={this.billingSame}
              onCollapsedChange={(event: CustomEvent<boolean>) => (this.billingSame = event.detail)}
            >
              <any-input-text label="Street" placeholder="Knez Mihailova 1"></any-input-text>
              <any-input-text label="City" placeholder="Belgrade"></any-input-text>
            </any-fieldset>
            <p class="fieldset-demo-state">collapsed: {String(this.billingSame)}</p>
          </div>
        );
      default:
        return (
          <div class="full-card fieldset-demo-center">
            <any-fieldset class="fieldset-demo-fieldset" legend="Shipping address">
              <any-input-text label="Street" placeholder="Knez Mihailova 1"></any-input-text>
              <any-input-text label="City" placeholder="Belgrade"></any-input-text>
            </any-fieldset>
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
          <app-code code={this.code} selector="any-fieldset"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "toggleable":
        return (
          <p>
            <code>toggleable</code> turns the legend into a button with <code>aria-expanded</code> and{" "}
            <code>aria-controls</code>. <code>collapsed</code> is the state and <code>collapsedChange</code> reports
            what the user did; the height animates, or not with reduced motion.
          </p>
        );
      case "legend":
        return (
          <p>
            The <code>legend</code> slot takes markup, such as an icon and a Tag, and replaces the prop. The native{" "}
            <code>&lt;fieldset&gt;</code> is named by the legend's text.
          </p>
        );
      case "controlled":
        return (
          <p>
            The app can set <code>collapsed</code> itself: here the billing address collapses while it matches the
            shipping address. The fieldset does not disable the controls inside; set their own{" "}
            <code>disabled</code>.
          </p>
        );
      default:
        return (
          <p>
            A fieldset groups related controls under a legend: a native <code>&lt;fieldset&gt;</code> with a{" "}
            <code>&lt;legend&gt;</code>, so screen readers announce the group.
          </p>
        );
    }
  }
}
