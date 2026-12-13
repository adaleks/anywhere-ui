import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "date-picker-disabled",
  shadow: false,
  scoped: true,
})
export class DatePickerDisabled {
  @Prop() textId: string;
  @Prop() textTitle: string;

  private isWeekend = (date: Date) =>
    date.getDay() === 0 || date.getDay() === 6;

  public code: any = {
    basic: `<any-date-picker [disabledDates]="isWeekend"></any-date-picker>`,
    html: `<any-date-picker
  [disabledDates]="isWeekend"
></any-date-picker>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.disabledDates = (date) => date.getDay() === 0 || date.getDay() === 6;`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Pass a predicate to disable arbitrary days such as weekends,
              holidays or dates already reserved.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              value={new Date(2024, 5, 10)}
              disabledDates={this.isWeekend}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-disabled"></app-code>
        </section>
      </Host>
    );
  }
}
