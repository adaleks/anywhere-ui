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

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const toDate = (value: DateValue): Date | null => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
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

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    const start = this.rangeValue()[0];
    if (start) this.viewDate = start;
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

  /** Opens the calendar. */
  async show() {
    if (this.disabled || this.readonly || this.visible) return;
    this.visible = true;
    this.viewMode = "days";
    this.hoverDate = null;
    this.addDocumentListener();
    this.visibleChange.emit(true);
  }

  /** Closes the calendar. */
  async hide() {
    this.close();
  }

  /** Toggles the calendar. */
  async toggle() {
    if (this.disabled || this.readonly) return;
    if (this.visible) this.close();
    else await this.show();
  }

  /** Clears the selected value. */
  async clear() {
    this.pendingStart = null;
    this.hoverDate = null;
    this.value = this.selectionMode === "range" ? [] : null;
    this.valueChange.emit(this.value);
  }

  private close() {
    if (!this.visible) return;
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

  private isDisabledDate(date: Date): boolean {
    const day = startOfDay(date);
    const min = toDate(this.minDate);
    const max = toDate(this.maxDate);
    if (min && day < min) return true;
    if (max && day > max) return true;
    return !!this.disabledDates?.(day);
  }

  private selectDate(date: Date) {
    if (this.disabled || this.readonly) return;
    if (this.isDisabledDate(date)) return;
    const day = startOfDay(date);
    if (this.selectionMode === "single") {
      this.value = day;
      this.viewDate = day;
      this.valueChange.emit(this.value);
      this.close();
      return;
    }

    const current = this.rangeValue();
    if (!this.pendingStart || current.length === 2) {
      this.pendingStart = day;
      this.value = [day];
      this.viewDate = day;
      return;
    }

    const start = this.pendingStart;
    const range = start <= day ? [start, day] : [day, start];
    this.pendingStart = null;
    this.value = range;
    this.viewDate = day;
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
    this.viewDate = new Date(this.viewDate.getFullYear(), month, 1);
    this.viewMode = "days";
  }

  private chooseYear(year: number) {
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

  private formatValue(): string {
    const values = this.rangeValue();
    if (!values.length) return "";
    if (this.selectionMode === "single" || values.length === 1) {
      return this.formatDate(values[0]);
    }
    return `${this.formatDate(values[0])} – ${this.formatDate(values[1])}`;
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
        <div class="any-date-picker-input-wrap">
          <input
            {...inputPT.attrs}
            id={this.inputId}
            part={classNames("input", inputPT.part)}
            class={classNames("any-date-picker-input any-inputtext any-corner-all", this.invalid && "any-invalid", inputPT.class)}
            type="text"
            readonly
            value={this.formatValue()}
            placeholder={this.placeholder}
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
        {this.helperText && (
          <small
            id={`${this.inputId}-helper`}
            class={classNames("any-date-picker-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}

        <any-overlay
          target={this.element}
          visible={this.visible}
          showAnimation="fadeScaleIn"
          hideAnimation="fadeScaleOut"
        >
          <div
            {...panelPT.attrs}
            part={classNames("panel", panelPT.part)}
            class={classNames("any-date-picker-panel", panelPT.class)}
            role="dialog"
            aria-modal="false"
            aria-label={this.selectionMode === "range" ? "Choose a date range" : "Choose a date"}
          >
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

            {this.viewMode === "days" && (
              <table
              {...tablePT.attrs}
              part={classNames("table", tablePT.part)}
              class={classNames("any-date-picker-table", tablePT.class)}
              role="grid"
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
                              aria-label={this.formatDate(date)}
                              aria-selected={`${selected}`}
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

            {this.viewMode === "months" && (
              <div class="any-date-picker-grid any-date-picker-months">
                {Array.from({ length: 12 }, (_, month) => (
                  <button
                    type="button"
                    class={classNames(
                      "any-date-picker-grid-item",
                      month === this.viewDate.getMonth() &&
                        "any-date-picker-grid-item-active"
                    )}
                    onClick={() => this.chooseMonth(month)}
                  >
                    {new Intl.DateTimeFormat(this.locale, {
                      month: "short",
                    }).format(new Date(2024, month, 1))}
                  </button>
                ))}
              </div>
            )}

            {this.viewMode === "years" && (
              <div class="any-date-picker-grid any-date-picker-years">
                {this.years().map((year) => (
                  <button
                    type="button"
                    class={classNames(
                      "any-date-picker-grid-item",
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

            {this.showButtonBar && (
              <div
                {...footerPT.attrs}
                part={classNames("footer", footerPT.part)}
                class={classNames("any-date-picker-footer", footerPT.class)}
              >
                <button
                  {...todayPT.attrs}
                  type="button"
                  class={classNames("any-date-picker-action", todayPT.class)}
                  onClick={() => this.selectToday()}
                >
                  Today
                </button>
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
        </any-overlay>
      </Host>
    );
  }
}
