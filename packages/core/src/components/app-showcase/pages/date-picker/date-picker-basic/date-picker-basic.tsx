import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "date-picker-basic",
  shadow: false,
  scoped: true,
})
export class DatePickerBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value: Date = new Date(2024, 5, 10);

  public code: any = {
    basic: `<any-date-picker></any-date-picker>`,
    html: `<div class="full-card">
  <any-date-picker></any-date-picker>
</div>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.value = new Date(2024, 5, 10);

picker.addEventListener("valueChange", (event) => {
  console.log("selected", event.detail);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The date picker opens a calendar from the input. Selecting a day
              updates the value and closes the panel.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              value={this.value}
              onValueChange={(event) => (this.value = event.detail as Date)}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-basic"></app-code>
        </section>
      </Host>
    );
  }
}
