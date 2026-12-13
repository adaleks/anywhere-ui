import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "date-picker-footer",
  shadow: false,
  scoped: true,
})
export class DatePickerFooter {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value: Date = new Date(2024, 5, 10);

  public code: any = {
    basic: `<any-date-picker showButtonBar></any-date-picker>`,
    html: `<any-date-picker
  showButtonBar
  [value]="value"
  (aOnValueChange)="value = $event.detail"
></any-date-picker>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.showButtonBar = true;
picker.value = new Date(2024, 5, 10);`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The footer adds Today and Clear actions. Clear resets the value
              and emits the change, while Today selects the current date.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              showButtonBar
              value={this.value}
              onValueChange={(event) => (this.value = event.detail as Date)}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-footer"></app-code>
        </section>
      </Host>
    );
  }
}
