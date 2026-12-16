import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDatePickerPassThroughOptions } from "./date-picker-pt";

type DateValue = Date | string | null;
type DatePreset = { label: string; start: Date | string; end?: Date | string };

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const toRawDate = (value: DateValue): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const toDate = (value: DateValue): Date | null => {
  const date = toRawDate(value);
  return date ? startOfDay(date) : null;
};

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

@Component({
  tag: "any-date-picker",
  styleUrl: "date-picker.scss",
  shadow: true,
})
export class DatePicker {
  @Element() private element: HTMLElement;

  /** Selected date, or an array of two dates in range mode. */
  @Prop({ mutable: true }) value: Date | Date[] | string | null = null;

  /** Single date or date range selection. */
  @Prop() selectionMode: "single" | "range" = "single";

  /** Input placeholder. */
  @Prop() placeholder: string = "Select a date";

  /** Disables the date picker. */
  @Prop() disabled: boolean = false;

  /** Makes the input read-only and prevents opening. */
  @Prop() readonly: boolean = false;

  /** When present, the date picker is required. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the input. */
  @Prop() helperText: string;

  /** Earliest selectable date. */
  @Prop() minDate: Date | string | null = null;

  /** Latest selectable date. */
  @Prop() maxDate: Date | string | null = null;

  /** Optional predicate for dates that cannot be selected. */
  @Prop() disabledDates: (date: Date) => boolean = null;

  /** BCP 47 locale used for month, weekday and date labels. */
  @Prop() locale: string = undefined;

  /** First day of the week: 0 is Sunday, 1 is Monday. */
  @Prop() firstDayOfWeek: number = 0;

  /** Shows the Today and Clear footer actions. */
  @Prop() showButtonBar: boolean = true;

  /** Initial calendar granularity: date, month or year. */
  @Prop() view: "date" | "month" | "year" = "date";

  /** Renders the calendar inline without an input or overlay. */
  @Prop() inline: boolean = false;

  /** Shows a time picker below the calendar. */
  @Prop() showTime: boolean = false;

  /** Renders only the time picker. The value is still a Date. */
  @Prop() timeOnly: boolean = false;

  /** Hour format. When omitted, the locale decides between 12h with AM/PM and 24h. */
  @Prop() hourFormat: "12" | "24" | undefined = undefined;

  /** Quick presets shown above the calendar. In range mode a preset can provide an end date. */
  @Prop() presets: DatePreset[] = [];

  /** Input id used by an optional external label. */
  @Prop() inputId: string = `any-date-picker-${Math.random().toString(36).slice(2, 9)}`;

  /** Accessible label for the input. */
  @Prop() ariaLabel: string = "Choose a date";

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the date picker sections. */
  @Prop() pt?: AnyDatePickerPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /** Emitted when the selected date or range changes. */
  @Event({ composed: false }) valueChange: EventEmitter<Date | Date[] | null>;

  /** Emitted when the calendar opens or closes. */
  @Event({ composed: false }) visibleChange: EventEmitter<boolean>;

  /** Controls calendar visibility. */
  @Prop({ mutable: true }) visible: boolean = false;
  @State() private viewDate = new Date();
  @State() private pendingStart: Date | null = null;
  @State() private hoverDate: Date | null = null;
  @State() private viewMode: "days" | "months" | "years" = "days";
  @State() private focusedDate: Date | null = null;

  private isUnstyled = false;
  private focusPending = false;

  private initialViewMode(): "days" | "months" | "years" {
    if (this.view === "month") return "months";
    if (this.view === "year") return "years";
    return "days";
  }

  private defaultFocusDate(): Date {
    return startOfDay(this.rawRangeValue()[0] ?? new Date());
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    const start = this.rangeValue()[0];
    if (start) this.viewDate = start;
    this.viewMode = this.initialViewMode();
    this.focusedDate = this.defaultFocusDate();
  }

  componentDidRender() {
    if (this.focusPending) {
      this.focusPending = false;
      this.focusFocusedDay();
    }
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  disconnectedCallback() {
    this.removeDocumentListener();
  }

  private onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.visible) return;
    if (!event.composedPath().includes(this.element)) {
      this.close();
    }
  };

  private addDocumentListener() {
    document.addEventListener("pointerdown", this.onDocumentPointerDown);
  }

  private removeDocumentListener() {
    document.removeEventListener("pointerdown", this.onDocumentPointerDown);
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("disabled")
  @Watch("readonly")
  protected disabledChanged() {
    if (this.disabled || this.readonly) this.close();
  }

  @Watch("value")
  valueChanged() {
    const start = this.rangeValue()[0];
    if (start) this.viewDate = start;
  }

  @Watch("view")
  viewChanged() {
    this.viewMode = this.initialViewMode();
  }

  /** Opens the calendar. */
  async show() {
    if (this.disabled || this.readonly || this.inline || this.visible) return;
    this.visible = true;
    this.viewMode = this.initialViewMode();
    this.focusedDate = this.defaultFocusDate();
    this.hoverDate = null;
    this.addDocumentListener();
    this.visibleChange.emit(true);
    this.focusPending = true;
    this.focusFocusedDay();
  }

  /** Closes the calendar. */
  async hide() {
    this.close();
  }

  /** Toggles the calendar. */
  async toggle() {
    if (this.disabled || this.readonly || this.inline) return;
    if (this.visible) this.close();
    else await this.show();
  }

  /** Clears the selected value. */
  async clear() {
    if (this.disabled || this.readonly) return;
    this.pendingStart = null;
    this.hoverDate = null;
    this.focusedDate = this.defaultFocusDate();
    this.value = this.selectionMode === "range" ? [] : null;
    this.valueChange.emit(this.value);
  }

  private close() {
    if (this.inline || !this.visible) return;
    this.visible = false;
    this.removeDocumentListener();
    this.visibleChange.emit(false);
  }

  private rangeValue(): Date[] {
    if (!this.value) return [];
    const values = Array.isArray(this.value) ? this.value : [this.value];
    return values
      .map((value) => toDate(value))
      .filter((value): value is Date => !!value);
  }

  private rawRangeValue(): Date[] {
    if (!this.value) return [];
    const values = Array.isArray(this.value) ? this.value : [this.value];
    return values
      .map((value) => toRawDate(value))
      .filter((value): value is Date => !!value);
  }

  private isDisabledDate(date: Date): boolean {
    const day = startOfDay(date);
    const min = toDate(this.minDate);
    const max = toDate(this.maxDate);
    if (min && day < min) return true;
    if (max && day > max) return true;
    return !!this.disabledDates?.(day);
  }

  private withTime(date: Date): Date {
    const result = startOfDay(date);
    if (!this.showTime && !this.timeOnly) return result;
    const base = this.rawRangeValue()[0];
    if (base) result.setHours(base.getHours(), base.getMinutes(), 0, 0);
    return result;
  }

  private selectDate(date: Date) {
    if (this.disabled || this.readonly) return;
    if (this.isDisabledDate(date)) return;
    const day = startOfDay(date);
    const selected = this.withTime(day);
    if (this.selectionMode === "single") {
      this.value = selected;
      this.viewDate = day;
      this.valueChange.emit(this.value);
      this.close();
      return;
    }

    const current = this.rangeValue();
    if (!this.pendingStart || current.length === 2) {
      this.pendingStart = day;
      this.value = [selected];
      this.viewDate = day;
      return;
    }

    const start = this.withTime(this.pendingStart);
    const end = selected;
    const range = start <= end ? [start, end] : [end, start];
    this.pendingStart = null;
    this.value = range;
    this.viewDate = day;
    this.valueChange.emit(this.value);
    this.close();
  }

  private selectGranularity(date: Date) {
    if (this.disabled || this.readonly) return;
    const day = startOfDay(date);
    const selected = this.withTime(day);
    this.pendingStart = null;
    this.value = this.selectionMode === "range" ? [selected] : selected;
    this.viewDate = day;
    this.focusedDate = day;
    this.valueChange.emit(this.value);
    this.close();
  }

  private applyTime(hour: number, minute: number) {
    if (this.disabled || this.readonly) return;
    const current = this.rawRangeValue();
    const base = current[0] ?? new Date();
    const make = (source: Date) => {
      const next = new Date(source.getTime());
      next.setHours(hour, minute, 0, 0);
      return next;
    };
    const next = make(base);
    if (this.timeOnly) {
      this.value = next;
    } else if (this.selectionMode === "range") {
      this.value = current.length === 2 ? current.map(make) : [next];
    } else {
      this.value = next;
    }
    this.viewDate = startOfDay(next);
    this.valueChange.emit(this.value);
  }

  private timeDate(): Date {
    return this.rawRangeValue()[0] ?? new Date();
  }

  private timeParts(): [number, number] {
    const date = this.timeDate();
    return [date.getHours(), date.getMinutes()];
  }

  private selectPreset(preset: DatePreset) {
    if (this.disabled || this.readonly) return;
    const start = toDate(preset.start);
    if (!start) return;
    const end = preset.end ? toDate(preset.end) : null;
    const startValue = this.withTime(start);
    const endValue = end ? this.withTime(end) : null;
    this.pendingStart = null;
    if (this.selectionMode === "range" && endValue) {
      this.value = startValue <= endValue ? [startValue, endValue] : [endValue, startValue];
    } else {
      this.value = this.selectionMode === "range" ? [startValue] : startValue;
    }
    this.viewDate = start;
    this.focusedDate = start;
    this.valueChange.emit(this.value);
    this.close();
  }

  private selectToday() {
    if (this.disabled || this.readonly) return;
    this.selectDate(new Date());
  }

  private goMonth(delta: number) {
    this.viewDate = new Date(
      this.viewDate.getFullYear(),
      this.viewDate.getMonth() + delta,
      1
    );
  }

  private goYear(delta: number) {
    this.viewDate = new Date(
      this.viewDate.getFullYear() + delta,
      this.viewDate.getMonth(),
      1
    );
  }

  private goPrev() {
    if (this.viewMode === "years") {
      this.viewDate = new Date(
        this.viewDate.getFullYear() - 10,
        this.viewDate.getMonth(),
        1
      );
    } else if (this.viewMode === "months") {
      this.goYear(-1);
    } else {
      this.goMonth(-1);
    }
  }

  private goNext() {
    if (this.viewMode === "years") {
      this.viewDate = new Date(
        this.viewDate.getFullYear() + 10,
        this.viewDate.getMonth(),
        1
      );
    } else if (this.viewMode === "months") {
      this.goYear(1);
    } else {
      this.goMonth(1);
    }
  }

  private titleLabel(): string {
    if (this.viewMode === "months") {
      return String(this.viewDate.getFullYear());
    }
    if (this.viewMode === "years") {
      const start = Math.floor(this.viewDate.getFullYear() / 10) * 10;
      return `${start} – ${start + 9}`;
    }
    return this.monthYearLabel();
  }

  private cycleView() {
    this.viewMode =
      this.viewMode === "days"
        ? "months"
        : this.viewMode === "months"
          ? "years"
          : "days";
  }

  private chooseMonth(month: number) {
    const selected = new Date(this.viewDate.getFullYear(), month, 1);
    if (this.view === "month") {
      this.selectGranularity(selected);
      return;
    }
    this.viewDate = selected;
    this.viewMode = "days";
  }

  private chooseYear(year: number) {
    if (this.view === "year") {
      this.selectGranularity(new Date(year, 0, 1));
      return;
    }
    this.viewDate = new Date(year, this.viewDate.getMonth(), 1);
    this.viewMode = "months";
  }

  private years(): number[] {
    const start = Math.floor(this.viewDate.getFullYear() / 10) * 10;
    return Array.from({ length: 12 }, (_, index) => start - 1 + index);
  }

  private monthYearLabel(): string {
    return new Intl.DateTimeFormat(this.locale, {
      month: "long",
      year: "numeric",
    }).format(this.viewDate);
  }

  private weekdayLabels(): string[] {
    const formatter = new Intl.DateTimeFormat(this.locale, { weekday: "short" });
    const sunday = new Date(2024, 0, 7);
    return Array.from({ length: 7 }, (_, index) =>
      formatter.format(
        new Date(2024, 0, 7 + ((index + this.firstDayOfWeek) % 7))
      )
    );
  }

  private calendarDays(): Date[] {
    const first = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth(), 1);
    const offset =
      (first.getDay() - this.firstDayOfWeek + 7) % 7;
    return Array.from(
      { length: 42 },
      (_, index) =>
        new Date(
          first.getFullYear(),
          first.getMonth(),
          1 - offset + index
        )
    );
  }

  private isSelected(date: Date): boolean {
    return this.rangeValue().some((value) => sameDay(value, date));
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.locale, {
      dateStyle: "medium",
    }).format(date);
  }

  private formatTime(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
    };
    if (this.hourFormat === "12") options.hour12 = true;
    if (this.hourFormat === "24") options.hour12 = false;
    return new Intl.DateTimeFormat(this.locale, options).format(date);
  }

  private formatValue(): string {
    const values = this.rawRangeValue();
    if (!values.length) return "";
    if (this.timeOnly) return this.formatTime(values[0]);
    const start = this.showTime
      ? `${this.formatDate(values[0])} ${this.formatTime(values[0])}`
      : this.formatDate(values[0]);
    if (this.selectionMode === "single" || values.length === 1) {
      return start;
    }
    const end = this.showTime
      ? `${this.formatDate(values[1])} ${this.formatTime(values[1])}`
      : this.formatDate(values[1]);
    return `${start} – ${end}`;
  }

  private isInRange(date: Date): boolean {
    const values = this.rangeValue();
    const start =
      values.length === 2 ? values[0] : this.pendingStart;
    const end =
      values.length === 2 ? values[1] : this.pendingStart ? this.hoverDate : null;
    if (!start || !end) return false;
    const first = start <= end ? start : end;
    const last = start <= end ? end : start;
    return date > first && date < last;
  }

  private uses12Hour(): boolean {
    if (this.hourFormat === "12") return true;
    if (this.hourFormat === "24") return false;
    const resolved = new Intl.DateTimeFormat(this.locale, {
      hour: "numeric",
    }).resolvedOptions();
    const cycle = (resolved as any).hourCycle;
    return resolved.hour12 === true || cycle === "h11" || cycle === "h12";
  }

  private displayHour(): number {
    const [hour] = this.timeParts();
    return this.uses12Hour() ? hour % 12 || 12 : hour;
  }

  private currentPeriod(): "AM" | "PM" {
    return this.timeParts()[0] >= 12 ? "PM" : "AM";
  }

  private periodLabel(period: "AM" | "PM"): string {
    const date = new Date(2024, 0, 1, period === "PM" ? 13 : 1);
    return (
      new Intl.DateTimeFormat(this.locale, { hour: "numeric", hour12: true })
        .formatToParts(date)
        .find((part) => part.type === "dayPeriod")?.value || period
    );
  }

  private hourOptions(): number[] {
    return this.uses12Hour()
      ? Array.from({ length: 12 }, (_, index) => index + 1)
      : Array.from({ length: 24 }, (_, index) => index);
  }

  private minuteOptions(): number[] {
    return Array.from({ length: 60 }, (_, index) => index);
  }

  private hourChange(event: Event) {
    const [hour, minute] = this.timeParts();
    let nextHour = Number((event.target as HTMLSelectElement).value);
    if (this.uses12Hour()) {
      nextHour = (nextHour % 12) + (hour >= 12 ? 12 : 0);
    }
    this.applyTime(nextHour, minute);
  }

  private periodChange(event: Event) {
    const [hour, minute] = this.timeParts();
    const period = (event.target as HTMLSelectElement).value;
    this.applyTime((hour % 12) + (period === "PM" ? 12 : 0), minute);
  }

  private minuteChange(event: Event) {
    const [hour] = this.timeParts();
    this.applyTime(hour, Number((event.target as HTMLSelectElement).value));
  }

  private focusFocusedDay() {
    const focus = () => {
      const target = this.element.shadowRoot?.querySelector(
        `[data-date="${dateKey(this.focusedDate ?? this.defaultFocusDate())}"]`
      ) as HTMLElement;
      if (!target || target.offsetParent === null) return false;
      target.focus();
      return true;
    };
    if (!focus()) window.setTimeout(focus, 120);
  }

  private moveFocusedDay(date: Date, days = 0, months = 0) {
    const target = new Date(
      date.getFullYear(),
      date.getMonth() + months,
      date.getDate() + days
    );
    if (this.isDisabledDate(target)) return;
    this.focusedDate = target;
    if (
      target.getMonth() !== this.viewDate.getMonth() ||
      target.getFullYear() !== this.viewDate.getFullYear()
    ) {
      this.viewDate = new Date(target.getFullYear(), target.getMonth(), 1);
    }
    this.focusFocusedDay();
  }

  private handleDayKeyDown(event: KeyboardEvent, date: Date) {
    this.focusedDate = date;
    const weekStart =
      (date.getDay() - this.firstDayOfWeek + 7) % 7;
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        this.close();
        (this.element.shadowRoot?.querySelector(".any-date-picker-input") as HTMLElement)?.focus();
        break;
      case "ArrowLeft":
        event.preventDefault();
        this.moveFocusedDay(date, -1);
        break;
      case "ArrowRight":
        event.preventDefault();
        this.moveFocusedDay(date, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.moveFocusedDay(date, -7);
        break;
      case "ArrowDown":
        event.preventDefault();
        this.moveFocusedDay(date, 7);
        break;
      case "Home":
        event.preventDefault();
        this.moveFocusedDay(date, -weekStart);
        break;
      case "End":
        event.preventDefault();
        this.moveFocusedDay(date, 6 - weekStart);
        break;
      case "PageUp":
        event.preventDefault();
        this.moveFocusedDay(date, 0, -1);
        break;
      case "PageDown":
        event.preventDefault();
        this.moveFocusedDay(date, 0, 1);
        break;
    }
  }
  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "date-picker",
        name,
        this.pt,
        { props: this, state, instance: this },
        config.get("pt", {})
      )
    );
  }

  private renderPanel() {
    const panelPT = this.section("panel");
    const headerPT = this.section("header");
    const titlePT = this.section("title");
    const navPT = this.section("navButton");
    const tablePT = this.section("table");
    const weekdayPT = this.section("weekday");
    const dayPT = this.section("day");
    const daySelectedPT = this.section("daySelected");
    const dayRangePT = this.section("dayRange");
    const footerPT = this.section("footer");
    const todayPT = this.section("todayButton");
    const clearPT = this.section("clearButton");
    const presetsPT = this.section("presets");
    const presetPT = this.section("presetButton");
    const timePT = this.section("time");
    const timeSelectPT = this.section("timeSelect");
    const monthPT = this.section("monthButton");
    const yearPT = this.section("yearButton");
    const [timeHour, timeMinute] = this.timeParts();

    return (
          <div
            {...panelPT.attrs}
            part={classNames("panel", panelPT.part)}
            class={classNames("any-date-picker-panel", panelPT.class)}
            role="dialog"
            aria-modal="false"
            aria-label={this.timeOnly ? "Choose a time" : this.selectionMode === "range" ? "Choose a date range" : "Choose a date"}
          >
            {!this.timeOnly && this.presets?.length > 0 && (
              <div
                {...presetsPT.attrs}
                part={classNames("presets", presetsPT.part)}
                class={classNames("any-date-picker-presets", presetsPT.class)}
              >
                {this.presets.map((preset) => (
                  <button
                    {...presetPT.attrs}
                    type="button"
                    part={classNames("presetButton", presetPT.part)}
                    class={classNames("any-date-picker-preset", presetPT.class)}
                    onClick={() => this.selectPreset(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
            {!this.timeOnly && (
            <div
              {...headerPT.attrs}
              part={classNames("header", headerPT.part)}
              class={classNames("any-date-picker-header", headerPT.class)}
            >
              <button
                {...navPT.attrs}
                type="button"
                class="any-date-picker-nav"
                aria-label={this.viewMode === "years" ? "Previous decade" : this.viewMode === "months" ? "Previous year" : "Previous month"}
                onClick={() => this.goPrev()}
              >
                ‹
              </button>
              <button
                type="button"
                class={classNames("any-date-picker-title", titlePT.class)}
                aria-label="Choose month and year"
                onClick={() => this.cycleView()}
              >
                {this.titleLabel()}
              </button>
              <button
                {...navPT.attrs}
                type="button"
                class="any-date-picker-nav"
                aria-label={this.viewMode === "years" ? "Next decade" : this.viewMode === "months" ? "Next year" : "Next month"}
                onClick={() => this.goNext()}
              >
                ›
              </button>
            </div>
            )}

            {!this.timeOnly && this.viewMode === "days" && (
              <table
              {...tablePT.attrs}
              part={classNames("table", tablePT.part)}
              class={classNames("any-date-picker-table", tablePT.class)}
              role="grid"
              aria-label={this.timeOnly ? "Choose a time" : this.selectionMode === "range" ? "Choose a date range" : "Choose a date"}
              onMouseLeave={() => (this.hoverDate = null)}
            >
              <thead>
                <tr>
                  {this.weekdayLabels().map((label, index) => (
                    <th
                      {...weekdayPT.attrs}
                      key={label + index}
                      part={classNames("weekday", weekdayPT.part)}
                      class={classNames("any-date-picker-weekday", weekdayPT.class)}
                      scope="col"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }, (_, week) => (
                  <tr key={week}>
                    {this.calendarDays()
                      .slice(week * 7, week * 7 + 7)
                      .map((date) => {
                        const selected = this.isSelected(date);
                        const inRange = this.isInRange(date);
                        const otherMonth =
                          date.getMonth() !== this.viewDate.getMonth();
                        return (
                          <td key={dateKey(date)}>
                            <button
                              {...dayPT.attrs}
                              {...(selected ? daySelectedPT.attrs : {})}
                              type="button"
                              part={classNames(
                                "day",
                                dayPT.part,
                                selected ? "daySelected" : undefined,
                                selected ? daySelectedPT.part : undefined,
                                inRange ? "dayRange" : undefined,
                                inRange ? dayRangePT.part : undefined
                              )}
                              class={classNames(
                                "any-date-picker-day",
                                dayPT.class,
                                otherMonth && "any-date-picker-day-other",
                                selected && "any-date-picker-day-selected",
                                selected ? daySelectedPT.class : undefined,
                                inRange && "any-date-picker-day-range",
                                inRange ? dayRangePT.class : undefined,
                                sameDay(date, new Date()) &&
                                  "any-date-picker-day-today"
                              )}
                              disabled={this.isDisabledDate(date)}
                              data-date={dateKey(date)}
                              tabIndex={this.focusedDate && sameDay(date, this.focusedDate) ? 0 : -1}
                              aria-label={this.formatDate(date)}
                              aria-current={sameDay(date, new Date()) ? "date" : undefined}
                              aria-selected={`${selected}`}
                              onFocus={() => (this.focusedDate = date)}
                              onKeyDown={(event) => this.handleDayKeyDown(event, date)}
                              onMouseEnter={() => {
                                if (
                                  this.selectionMode === "range" &&
                                  this.pendingStart &&
                                  this.rangeValue().length < 2
                                ) {
                                  this.hoverDate = date;
                                }
                              }}
                              onClick={() => this.selectDate(date)}
                            >
                              {date.getDate()}
                            </button>
                          </td>
                        );
                      })}
                  </tr>
                ))}
              </tbody>
            </table>
            )}

            {!this.timeOnly && this.viewMode === "months" && (
              <div class="any-date-picker-grid any-date-picker-months">
                {Array.from({ length: 12 }, (_, month) => (
                  <button
                    {...monthPT.attrs}
                    type="button"
                    part={classNames("monthButton", monthPT.part)}
                    class={classNames(
                      "any-date-picker-grid-item",
                      monthPT.class,
                      month === this.viewDate.getMonth() &&
                        "any-date-picker-grid-item-active"
                    )}
                    aria-label={new Intl.DateTimeFormat(this.locale, {
                      month: "long",
                      year: "numeric",
                    }).format(new Date(this.viewDate.getFullYear(), month, 1))}
                    onClick={() => this.chooseMonth(month)}
                  >
                    {new Intl.DateTimeFormat(this.locale, {
                      month: "short",
                    }).format(new Date(2024, month, 1))}
                  </button>
                ))}
              </div>
            )}

            {!this.timeOnly && this.viewMode === "years" && (
              <div class="any-date-picker-grid any-date-picker-years">
                {this.years().map((year) => (
                  <button
                    {...yearPT.attrs}
                    type="button"
                    part={classNames("yearButton", yearPT.part)}
                    class={classNames(
                      "any-date-picker-grid-item",
                      yearPT.class,
                      year === this.viewDate.getFullYear() &&
                        "any-date-picker-grid-item-active"
                    )}
                    onClick={() => this.chooseYear(year)}
                  >
                    {year}
                  </button>
                ))}
              </div>
            )}

            {(this.showTime || this.timeOnly) && (
              <div
                {...timePT.attrs}
                part={classNames("time", timePT.part)}
                class={classNames("any-date-picker-time", timePT.class)}
                role="group"
                aria-label="Time"
              >
                <span class="any-date-picker-time-label">Time</span>
                <div class={classNames("any-date-picker-time-fields", this.uses12Hour() && "any-date-picker-time-fields-12")}>
                  <label class="any-date-picker-time-field">
                    <span>Hour</span>
                    <select
                      {...timeSelectPT.attrs}
                      class={classNames("any-date-picker-time-select", timeSelectPT.class)}
                      part={classNames("timeSelect", timeSelectPT.part)}
                      aria-label="Hour"
                      disabled={this.disabled || this.readonly}
                      onChange={(event) => this.hourChange(event)}
                    >
                      {this.hourOptions().map((hour) => (
                        <option value={hour} selected={hour === this.displayHour()}>
                          {String(hour).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label class="any-date-picker-time-field">
                    <span>Minute</span>
                    <select
                      {...timeSelectPT.attrs}
                      class={classNames("any-date-picker-time-select", timeSelectPT.class)}
                      part={classNames("timeSelect", timeSelectPT.part)}
                      aria-label="Minute"
                      disabled={this.disabled || this.readonly}
                      onChange={(event) => this.minuteChange(event)}
                    >
                      {this.minuteOptions().map((minute) => (
                        <option value={minute} selected={minute === timeMinute}>
                          {String(minute).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                  </label>
                  {this.uses12Hour() && (
                    <label class="any-date-picker-time-field">
                      <span>AM/PM</span>
                      <select
                        {...timeSelectPT.attrs}
                        class={classNames("any-date-picker-time-select", timeSelectPT.class)}
                        part={classNames("timeSelect", timeSelectPT.part)}
                        aria-label="AM/PM"
                        disabled={this.disabled || this.readonly}
                        onChange={(event) => this.periodChange(event)}
                      >
                        <option value="AM" selected={this.currentPeriod() === "AM"}>
                          {this.periodLabel("AM")}
                        </option>
                        <option value="PM" selected={this.currentPeriod() === "PM"}>
                          {this.periodLabel("PM")}
                        </option>
                      </select>
                    </label>
                  )}
                </div>
              </div>
            )}

            {this.showButtonBar && (
              <div
                {...footerPT.attrs}
                part={classNames("footer", footerPT.part)}
                class={classNames("any-date-picker-footer", footerPT.class)}
              >
                {!this.timeOnly && (
                <button
                  {...todayPT.attrs}
                  type="button"
                  class={classNames("any-date-picker-action", todayPT.class)}
                  onClick={() => this.selectToday()}
                >
                  Today
                </button>
                )}
                <button
                  {...clearPT.attrs}
                  type="button"
                  class={classNames("any-date-picker-action", clearPT.class)}
                  onClick={() => this.clear()}
                >
                  Clear
                </button>
              </div>
            )}
          </div>
    );
  }
  render() {
    const rootPT = this.section("root");
    const inputPT = this.section("input");
    const panelPT = this.section("panel");
    const headerPT = this.section("header");
    const titlePT = this.section("title");
    const navPT = this.section("navButton");
    const tablePT = this.section("table");
    const weekdayPT = this.section("weekday");
    const dayPT = this.section("day");
    const daySelectedPT = this.section("daySelected");
    const dayRangePT = this.section("dayRange");
    const footerPT = this.section("footer");
    const todayPT = this.section("todayButton");
    const clearPT = this.section("clearButton");
    const presetsPT = this.section("presets");
    const presetPT = this.section("presetButton");
    const timePT = this.section("time");
    const timeSelectPT = this.section("timeSelect");
    const monthPT = this.section("monthButton");
    const inlinePT = this.section("inline");

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.isUnstyled && "any-unstyled",
          rootPT.class,
          this.styleClass
        )}
        style={rootPT.style || this.anyStyle}
      >
        {!this.inline && (
        <div class="any-date-picker-input-wrap">
          <input
            {...inputPT.attrs}
            id={this.inputId}
            part={classNames("input", inputPT.part)}
            class={classNames("any-date-picker-input any-inputtext any-corner-all", this.invalid && "any-invalid", inputPT.class)}
            type="text"
            readonly
            value={this.formatValue()}
            placeholder={this.timeOnly && this.placeholder === "Select a date" ? "Select a time" : this.placeholder}
            disabled={this.disabled}
            aria-label={this.ariaLabel}
            aria-haspopup="dialog"
            aria-expanded={`${this.visible}`}
            aria-invalid={this.invalid ? "true" : undefined}
            aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
            required={this.required}
            onClick={() => this.toggle()}
            onKeyDown={(event) => {
              if (event.key === "Escape") this.close();
              if (event.key === "Enter" || event.key === "ArrowDown") {
                event.preventDefault();
                this.show();
              }
            }}
          />
          <button
            type="button"
            class="any-date-picker-trigger"
            aria-label="Open calendar"
            tabIndex={-1}
            disabled={this.disabled || this.readonly}
            onClick={() => this.toggle()}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
          </button>
        </div>
        )}
        {this.helperText && (
          <small
            id={`${this.inputId}-helper`}
            class={classNames("any-date-picker-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}

        {this.inline ? (
          <div
            {...inlinePT.attrs}
            part={classNames("inline", inlinePT.part)}
            class={classNames("any-date-picker-inline", inlinePT.class)}
          >
            {this.renderPanel()}
          </div>
        ) : (
          <any-overlay
            target={this.element}
            visible={this.visible}
            showAnimation="fadeScaleIn"
            hideAnimation="fadeScaleOut"
          >
            {this.renderPanel()}
          </any-overlay>
        )}
      </Host>
    );
  }
}
