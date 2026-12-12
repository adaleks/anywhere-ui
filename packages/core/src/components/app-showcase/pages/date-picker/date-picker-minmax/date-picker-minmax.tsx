import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "date-picker-minmax",
  shadow: false,
  scoped: true,
})
export class DatePickerMinMax {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-date-picker minDate="2024-06-05" maxDate="2024-06-20"></any-date-picker>`,
    html: `<any-date-picker
  [minDate]="minDate"
  [maxDate]="maxDate"
></any-date-picker>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.minDate = new Date(2024, 5, 5);
picker.maxDate = new Date(2024, 5, 20);`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Minimum and maximum dates disable days outside the allowed
              interval. The navigation can still move between months.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              value={new Date(2024, 5, 10)}
              minDate={new Date(2024, 5, 5)}
              maxDate={new Date(2024, 5, 20)}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-minmax"></app-code>
        </section>
      </Host>
    );
  }
}
