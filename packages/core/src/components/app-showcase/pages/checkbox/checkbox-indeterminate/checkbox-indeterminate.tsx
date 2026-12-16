import { Component, Host, Prop, State, h } from "@stencil/core";

const TOPPINGS = ["Cheese", "Mushrooms", "Olives"];

@Component({
  tag: "checkbox-indeterminate",
  shadow: false,
  scoped: true,
})
export class CheckboxIndeterminate {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selected: string[] = ["Cheese"];

  code: any = {
    basic: `<any-checkbox binary indeterminate label="All toppings"></any-checkbox>`,
    html: `<div class="full-card checkbox-indeterminate-demo">
  <any-checkbox id="all" binary label="All toppings"></any-checkbox>
  <div class="checkbox-indeterminate-children">
    <any-checkbox name="topping" binary value="Cheese" label="Cheese" checked></any-checkbox>
    <any-checkbox name="topping" binary value="Mushrooms" label="Mushrooms"></any-checkbox>
    <any-checkbox name="topping" binary value="Olives" label="Olives"></any-checkbox>
  </div>
</div>`,
    javascript: `const all = document.querySelector("#all");
const toppings = Array.from(document.querySelectorAll('any-checkbox[name="topping"]'));

function syncParent() {
  const checked = toppings.filter((item) => item.checked).length;
  all.checked = checked === toppings.length;
  all.indeterminate = checked > 0 && checked < toppings.length;
}

all.addEventListener("valueChange", (event) => {
  // Ignore the echo when syncParent() updates the parent programmatically.
  const checked = toppings.filter((item) => item.checked).length;
  if (event.detail.checked === (checked === toppings.length)) return;
  toppings.forEach((item) => (item.checked = event.detail.checked));
});

toppings.forEach((item) => item.addEventListener("valueChange", syncParent));
syncParent();`,
  };

  private toggleAll(checked: boolean) {
    const all = this.selected.length === TOPPINGS.length;
    if (checked === all) return;
    this.selected = checked ? [...TOPPINGS] : [];
  }

  private toggleOne(name: string, checked: boolean) {
    const has = this.selected.includes(name);
    if (checked === has) return;
    this.selected = checked
      ? TOPPINGS.filter((item) => item === name || this.selected.includes(item))
      : this.selected.filter((item) => item !== name);
  }

  render() {
    const count = this.selected.length;
    const all = count === TOPPINGS.length;
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>indeterminate</code> shows a mixed state, typically on a parent checkbox
              when only some of its children are checked. Screen readers announce it as
              "mixed"; a click clears it and checks the box.
            </p>
          </app-docsectiontext>
          <div class="full-card checkbox-indeterminate-demo">
            <any-checkbox
              binary
              label="All toppings"
              checked={all}
              indeterminate={count > 0 && !all}
              onValueChange={(event) => this.toggleAll(event.detail.checked)}
            ></any-checkbox>
            <div class="checkbox-indeterminate-children">
              {TOPPINGS.map((name) => (
                <any-checkbox
                  name="topping"
                  binary
                  value={name}
                  label={name}
                  checked={this.selected.includes(name)}
                  onValueChange={(event) => this.toggleOne(name, event.detail.checked)}
                ></any-checkbox>
              ))}
            </div>
            <p class="any-data-table-demo-state">
              Selected: {this.selected.join(", ") || "none"}
            </p>
          </div>
          <app-code code={this.code} selector="checkbox-indeterminate"></app-code>
        </section>
      </Host>
    );
  }
}
