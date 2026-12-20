import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;
const TOPPINGS = ["Cheese", "Mushrooms", "Olives"];

@Component({
  tag: "checkbox-mobile",
  styleUrl: "checkbox-mobile.scss",
  shadow: false,
  scoped: true,
})
export class CheckboxMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() selected: string[] = ["Cheese"];

  private toggle(topping: string, checked: boolean) {
    const rest = this.selected.filter((item) => item !== topping);
    this.selected = checked ? [...rest, topping] : rest;
  }

  code: any = {
    basic: `<any-checkbox label="Cheese" device-mode="mobile"></any-checkbox>`,

    html: `<fieldset class="toppings" device-mode="mobile">
  <any-checkbox name="topping" value="Cheese" label="Cheese" checked="true"></any-checkbox>
  <any-checkbox name="topping" value="Mushrooms" label="Mushrooms"></any-checkbox>
  <any-checkbox name="topping" value="Olives" label="Olives"></any-checkbox>
</fieldset>
<p>Selected: <span id="toppings-value">Cheese</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const output = document.getElementById("toppings-value");
const boxes = document.querySelectorAll(".toppings any-checkbox");
boxes.forEach((box) => {
  box.addEventListener("valueChange", () => {
    const selected = [...boxes].filter((item) => item.checked).map((item) => item.value);
    output.textContent = selected.join(", ") || "none";
  });
});`,
  };

  render() {
    const count = this.selected.length;
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the box grows to 24px with a 44px hit area around
              it, and the label row reaches the touch target, so a tap on the
              box or on the label toggles the checkbox. The indeterminate state,
              helper text and Pass Through work the same way. Set{" "}
              <code>deviceMode</code> on the checkbox, on an ancestor or
              globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="checkbox-mobile__list" device-mode={mode}>
                  {TOPPINGS.map((topping) => (
                    <any-checkbox
                      label={topping}
                      value={topping}
                      checked={this.selected.includes(topping)}
                      onValueChange={(event) =>
                        this.toggle(topping, !!event.detail?.checked)
                      }
                    ></any-checkbox>
                  ))}
                  <any-checkbox
                    label="All toppings"
                    checked={count === TOPPINGS.length}
                    indeterminate={count > 0 && count < TOPPINGS.length}
                    disabled={true}
                    helperText="Mixed while only some are selected."
                  ></any-checkbox>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Selected: <strong>{this.selected.join(", ") || "none"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="checkbox-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
