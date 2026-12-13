import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "date-picker-locale",
  shadow: false,
  scoped: true,
})
export class DatePickerLocale {
  @Prop() textId: string;
  @Prop() textTitle: string;

  public code: any = {
    basic: `<any-date-picker locale="de-DE" first-day-of-week="1"></any-date-picker>`,
    html: `<div class="full-card">
  <any-date-picker locale="de-DE" first-day-of-week="1"></any-date-picker>
</div>`,
    javascript: `const picker = document.querySelector("any-date-picker");
picker.locale = "de-DE";
picker.firstDayOfWeek = 1;
picker.value = new Date(2024, 5, 10);`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              Locale controls month, weekday and date labels. Use
              <code> firstDayOfWeek</code> to start the calendar on Monday or
              another weekday.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-date-picker
              locale="de-DE"
              firstDayOfWeek={1}
              value={new Date(2024, 5, 10)}
            ></any-date-picker>
          </div>
          <app-code code={this.code} selector="date-picker-locale"></app-code>
        </section>
      </Host>
    );
  }
}
