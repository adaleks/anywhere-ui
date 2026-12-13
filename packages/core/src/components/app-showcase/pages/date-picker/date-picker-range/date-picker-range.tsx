import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "date-picker-range",
  shadow: false,
  scoped: true,
})
export class DatePickerRange {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value: Date[] = [new Date(2024, 5, 10), new Date(2024, 5, 18)];

  public code: any = {
    basic: `<any-date-picker selection-mode="range"></any-date-picker>`,
    html: `<div class="full-card">
  <any-date-picker selection-mode="range"></any-date-picker>
</div>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.selectionMode = "range";
picker.value = [new Date(2024, 5, 10), new Date(2024, 5, 18)];

picker.addEventListener("valueChange", (event) => {
  console.log("range", event.detail);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Range mode selects a start and end date. The intermediate days
              are highlighted while the value contains both dates.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              selectionMode="range"
              value={this.value}
              onValueChange={(event) => (this.value = event.detail as Date[])}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-range"></app-code>
        </section>
      </Host>
    );
  }
}
