import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "date-picker-p0-demo",
  shadow: false,
  scoped: true,
})
export class DatePickerP0Demo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() timeValue: Date = new Date(2024, 5, 10, 9, 30);
  @State() timeOnlyValue: Date = new Date(2024, 5, 10, 9, 30);
  @State() monthValue: Date = new Date(2024, 5, 1);
  @State() yearValue: Date = new Date(2024, 0, 1);
  @State() inlineValue: Date = new Date(2024, 5, 10);
  @State() presetValue: Date[] = [new Date(2024, 5, 10), new Date(2024, 5, 18)];
  @State() keyboardValue: Date = new Date(2024, 5, 10);

  private isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

  private get code(): any {
    if (this.textId === "month-year") {
      return {
        basic: `<any-date-picker view="month"></any-date-picker>
<any-date-picker view="year"></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker view="month"></any-date-picker>
  <any-date-picker view="year"></any-date-picker>
</div>`,
        javascript: `const monthPicker = document.querySelector("any-date-picker");
const yearPicker = document.querySelectorAll("any-date-picker")[1];
monthPicker.value = new Date(2024, 5, 1);
yearPicker.value = new Date(2024, 0, 1);

for (const picker of [monthPicker, yearPicker]) {
  picker.addEventListener("valueChange", (event) => console.log("value", event.detail));
}`,
  };
    }
    if (this.textId === "time-only") {
      return {
        basic: `<any-date-picker time-only></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker time-only></any-date-picker>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
picker.timeOnly = true;
picker.value = new Date(2024, 5, 10, 9, 30);
picker.addEventListener("valueChange", (event) => console.log("time", event.detail));`,
      };
    }
    if (this.textId === "inline") {
      return {
        basic: `<any-date-picker inline></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker inline></any-date-picker>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
picker.inline = true;
picker.value = new Date(2024, 5, 10);
picker.addEventListener("valueChange", (event) => console.log("value", event.detail));`,
      };
    }
    if (this.textId === "presets") {
      return {
        basic: `<any-date-picker selection-mode="range"></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker selection-mode="range"></any-date-picker>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
picker.selectionMode = "range";
const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};
picker.presets = [
  { label: "Last 7 days", start: new Date(2024, 5, 4), end: new Date(2024, 5, 10) },
  { label: "This month", start: new Date(2024, 5, 1), end: new Date(2024, 5, 30) },
  // Functions are resolved on click, so relative ranges stay current.
  { label: "Past 30 days (today)", start: () => daysAgo(29), end: () => new Date() },
];
picker.addEventListener("valueChange", (event) => console.log("range", event.detail));`,
      };
    }
    if (this.textId === "keyboard") {
      return {
        basic: `<any-date-picker></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker></any-date-picker>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
picker.value = new Date(2024, 5, 10);
picker.addEventListener("valueChange", (event) => console.log("value", event.detail));

// Open the calendar, then use ArrowLeft/Right/Up/Down, Home/End,
// PageUp/PageDown (Shift for a year) and Enter/Space to navigate and select days.
// Arrow keys skip disabled days; in the month and year grids they move between cells.
picker.disabledDates = (date) => date.getDay() === 0 || date.getDay() === 6;`,
      };
    }
    return {
      basic: `<any-date-picker show-time></any-date-picker>`,
      html: `<div class="full-card">
  <any-date-picker show-time></any-date-picker>
</div>`,
      javascript: `const picker = document.querySelector("any-date-picker");
picker.showTime = true;
picker.value = new Date(2024, 5, 10, 9, 30);
picker.addEventListener("valueChange", (event) => console.log("value", event.detail));`,
    };
  }

  private describe(): string {
    if (this.textId === "month-year") {
      return "Use view=\"month\" or view=\"year\" to select a month or a year directly. The value is still a Date.";
    }
        if (this.textId === "time-only") {
      return "time-only renders just the hour and minute controls. The value stays a Date, preserving the selected day while changing the time.";
    }
    if (this.textId === "inline") {
      return "An inline calendar renders directly in the page, with no input or overlay, and keeps the value in sync with the controlled state.";
    }
    if (this.textId === "presets") {
      return "Presets appear above the calendar as quick range actions. Selecting one updates the value immediately, and the preset that matches the value is highlighted. start and end may be functions, so relative ranges are computed when the preset is clicked.";
    }
    if (this.textId === "keyboard") {
      return "The day grid is a single tab stop. Arrow keys move between days and skip disabled ones (weekends here), Home/End move within the week, PageUp/PageDown change months and Shift+PageUp/PageDown change years. While a range is half selected, the focused day previews its end. In the month and year grids the arrow keys move between cells.";
    }
    return "show-time adds hour and minute controls to the calendar. Selecting a day keeps the chosen time. The hour format follows the locale unless hour-format is set.";
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>{this.describe()}</p>
          </app-docsectiontext>
          <div class="full-card">
            {this.textId === "time-only" ? (
              <any-date-picker
                timeOnly
                value={this.timeOnlyValue}
                onValueChange={(event) => (this.timeOnlyValue = event.detail as Date)}
              ></any-date-picker>
            ) : this.textId === "month-year" ? (
              <div class="date-picker-p0-pair">
                <div>
                  <small>Month</small>
                  <any-date-picker
                    view="month"
                    value={this.monthValue}
                    onValueChange={(event) => (this.monthValue = event.detail as Date)}
                  ></any-date-picker>
                </div>
                <div>
                  <small>Year</small>
                  <any-date-picker
                    view="year"
                    value={this.yearValue}
                    onValueChange={(event) => (this.yearValue = event.detail as Date)}
                  ></any-date-picker>
                </div>
              </div>
            ) : this.textId === "inline" ? (
              <any-date-picker
                inline
                value={this.inlineValue}
                onValueChange={(event) => (this.inlineValue = event.detail as Date)}
              ></any-date-picker>
            ) : this.textId === "presets" ? (
              <any-date-picker
                selectionMode="range"
                value={this.presetValue}
                presets={[
                  {
                    label: "Last 7 days",
                    start: new Date(2024, 5, 4),
                    end: new Date(2024, 5, 10),
                  },
                  {
                    label: "This month",
                    start: new Date(2024, 5, 1),
                    end: new Date(2024, 5, 30),
                  },
                  {
                    label: "Past 30 days (today)",
                    start: () => {
                      const date = new Date();
                      date.setDate(date.getDate() - 29);
                      return date;
                    },
                    end: () => new Date(),
                  },
                ]}
                onValueChange={(event) => (this.presetValue = event.detail as Date[])}
              ></any-date-picker>
            ) : this.textId === "keyboard" ? (
              <any-date-picker
                disabledDates={this.isWeekend}
                value={this.keyboardValue}
                onValueChange={(event) => (this.keyboardValue = event.detail as Date)}
              ></any-date-picker>
            ) : (
              <any-date-picker
                showTime
                value={this.timeValue}
                onValueChange={(event) => (this.timeValue = event.detail as Date)}
              ></any-date-picker>
            )}
          </div>
          <app-code code={this.code} selector="any-date-picker"></app-code>
        </section>
      </Host>
    );
  }
}
