import { Component, Host, Prop, State, h } from "@stencil/core";

const EVENT_DAYS = [3, 12, 20, 27];

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);

const describeValue = (value: Date | Date[] | null) => {
  if (!value) return "none";
  const dates = Array.isArray(value) ? value : [value];
  return dates.length ? dates.map(formatDate).join(" – ") : "none";
};

@Component({
  tag: "date-picker-p1-demo",
  shadow: false,
  scoped: true,
})
export class DatePickerP1Demo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rangeValue: Date[] = [new Date(2024, 5, 24), new Date(2024, 6, 5)];
  @State() weekValue: Date = new Date(2024, 5, 10);
  @State() templateValue: Date = new Date(2024, 5, 12);
  @State() footerValue: Date = new Date(2024, 5, 10);
  @State() visible = false;

  private footerPicker: HTMLAnyDatePickerElement;

  /** Marks the days that have an event with a dot under the day number. */
  private eventTemplate = ({ day, month, otherMonth }: { day: number; month: number; otherMonth: boolean }) => {
    if (otherMonth || month !== 5 || !EVENT_DAYS.includes(day)) return null;
    const content = document.createElement("span");
    content.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px";
    const dot = document.createElement("span");
    dot.style.cssText = "width:4px;height:4px;border-radius:50%;background:currentColor";
    content.append(String(day), dot);
    return content;
  };

  private get code(): any {
    if (this.textId === "week-numbers") {
      return {
        basic: `<any-date-picker inline show-week></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker inline show-week week-header="Wk" first-day-of-week="1"></any-date-picker>
  <p>Selected: Jun 10, 2024</p>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
picker.inline = true;
picker.showWeek = true;
picker.weekHeader = "Wk";
picker.firstDayOfWeek = 1;
picker.value = new Date(2024, 5, 10);

picker.addEventListener("valueChange", (event) => {
  document.querySelector("p").textContent = "Selected: " + event.detail.toDateString();
});`,
      };
    }
    if (this.textId === "date-template") {
      return {
        basic: `<any-date-picker></any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker placeholder="Pick an event day"></any-date-picker>
  <p>Selected: Jun 12, 2024</p>
</div>`,
        javascript: `const eventDays = [3, 12, 20, 27];
const picker = document.querySelector("any-date-picker");
picker.value = new Date(2024, 5, 12);

// Return text, a new DOM node, or null for the default day number.
picker.dateTemplate = ({ day, month, otherMonth }) => {
  if (otherMonth || month !== 5 || !eventDays.includes(day)) return null;
  const content = document.createElement("span");
  content.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px";
  const dot = document.createElement("span");
  dot.style.cssText = "width:4px;height:4px;border-radius:50%;background:currentColor";
  content.append(String(day), dot);
  return content;
};

picker.addEventListener("valueChange", (event) => {
  document.querySelector("p").textContent = "Selected: " + event.detail.toDateString();
});`,
      };
    }
    if (this.textId === "footer-template") {
      return {
        basic: `<any-date-picker>
  <any-button slot="footer" label="Done"></any-button>
</any-date-picker>`,
        html: `<div class="full-card">
  <any-date-picker>
    <div slot="footer" class="date-picker-p1-footer">
      <span>Deliveries arrive before noon.</span>
      <any-button label="Done"></any-button>
    </div>
  </any-date-picker>
  <p>Selected: Jun 10, 2024</p>
</div>`,
        javascript: `const picker = document.querySelector("any-date-picker");
const done = picker.querySelector("any-button");
picker.value = new Date(2024, 5, 10);

// The footer slot is your own markup: close the calendar through the public API.
done.addEventListener("click", () => picker.close());

picker.addEventListener("valueChange", (event) => {
  document.querySelector("p").textContent = "Selected: " + event.detail.toDateString();
});
picker.addEventListener("visibleChange", (event) => console.log("open", event.detail));`,
      };
    }
    return {
      basic: `<any-date-picker selection-mode="range" number-of-months="2"></any-date-picker>`,
      html: `<div class="full-card">
  <any-date-picker selection-mode="range" number-of-months="2"></any-date-picker>
  <p>Selected: Jun 24, 2024 – Jul 5, 2024</p>
</div>`,
      javascript: `const picker = document.querySelector("any-date-picker");
picker.selectionMode = "range";
picker.numberOfMonths = 2;
picker.value = [new Date(2024, 5, 24), new Date(2024, 6, 5)];

picker.addEventListener("valueChange", (event) => {
  const [start, end] = event.detail;
  document.querySelector("p").textContent =
    "Selected: " + start.toDateString() + (end ? " – " + end.toDateString() : "");
});`,
    };
  }

  private describe(): string {
    if (this.textId === "week-numbers") {
      return "show-week adds the ISO 8601 week number in front of every row. week-header sets the column title, and the numbers follow first-day-of-week.";
    }
    if (this.textId === "date-template") {
      return "dateTemplate renders the content of every day. It receives the date and its state (today, selected, inRange, disabled, otherMonth) and returns text, a new DOM node, or null for the default number. Here the days with an event get a dot.";
    }
    if (this.textId === "footer-template") {
      return "Content in the footer slot is shown at the bottom of the calendar, below Today and Clear. It is your own markup, so it can close the calendar through close().";
    }
    return "number-of-months shows several months side by side. Arrow keys and PageUp/PageDown move across them, and selecting a day in the second month keeps the view in place. On narrow screens the months stack.";
  }

  private renderPicker() {
    if (this.textId === "week-numbers") {
      return (
        <any-date-picker
          inline
          showWeek
          weekHeader="Wk"
          firstDayOfWeek={1}
          locale="en-US"
          class="date-picker-p1-inline"
          value={this.weekValue}
          onValueChange={(event) => (this.weekValue = event.detail as Date)}
        ></any-date-picker>
      );
    }
    if (this.textId === "date-template") {
      return (
        <any-date-picker
          placeholder="Pick an event day"
          locale="en-US"
          dateTemplate={this.eventTemplate}
          value={this.templateValue}
          onValueChange={(event) => (this.templateValue = event.detail as Date)}
        ></any-date-picker>
      );
    }
    if (this.textId === "footer-template") {
      return (
        <any-date-picker
          ref={(element) => (this.footerPicker = element)}
          locale="en-US"
          value={this.footerValue}
          onValueChange={(event) => (this.footerValue = event.detail as Date)}
          onVisibleChange={(event) => (this.visible = event.detail)}
        >
          <div slot="footer" class="date-picker-p1-footer">
            <span>Deliveries arrive before noon.</span>
            <any-button label="Done" onClick={() => this.footerPicker?.close()}></any-button>
          </div>
        </any-date-picker>
      );
    }
    return (
      <any-date-picker
        selectionMode="range"
        numberOfMonths={2}
        locale="en-US"
        value={this.rangeValue}
        onValueChange={(event) => (this.rangeValue = event.detail as Date[])}
      ></any-date-picker>
    );
  }

  private stateLine(): string {
    if (this.textId === "week-numbers") return `Selected: ${describeValue(this.weekValue)}`;
    if (this.textId === "date-template") {
      const value = this.templateValue;
      const event = value && value.getMonth() === 5 && EVENT_DAYS.includes(value.getDate());
      return `Selected: ${describeValue(value)}${event ? " (event day)" : ""}`;
    }
    if (this.textId === "footer-template") {
      return `Selected: ${describeValue(this.footerValue)} · Calendar ${this.visible ? "open" : "closed"}`;
    }
    return `Selected: ${describeValue(this.rangeValue)}`;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>{this.describe()}</p>
          </app-docsectiontext>
          <div class="full-card date-picker-p1-card">
            {this.renderPicker()}
            <p class="date-picker-p1-state">{this.stateLine()}</p>
          </div>
          <app-code code={this.code} selector="date-picker-p1-demo"></app-code>
        </section>
      </Host>
    );
  }
}
