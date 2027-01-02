import { directChild, setFormValue } from "../../utils/helpers";
import {
  AttachInternals,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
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
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import {
  emptyFieldSlots,
  fieldClasses,
  FieldSlots,
  FieldSlotsController,
  renderFieldSlot,
  renderFloatLabel,
  renderStaticLabel,
} from "../../utils/form-field";
import type {
  DatePickerDateMeta,
  DatePickerDateTemplate,
  DatePickerPreset,
  DatePickerPresetDate,
} from "./date-picker-types";
import { containComponentEvents } from "../../utils/events";

type DateValue = Date | string | null;
type PanelView = "days" | "months" | "years";

const MAX_MONTHS = 12;

/** Pass Through sections forwarded to the mobile sheet of `any-overlay`. */
const SHEET_SECTIONS = [
  "backdrop",
  "sheet",
  "sheetHandle",
  "sheetHeader",
  "sheetContent",
  "sheetFooter",
] as const;

/** A horizontal swipe this long (px) over the calendar changes the month in mobile mode. */
const SWIPE_DISTANCE = 48;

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

const firstOfMonth = (year: number, month: number) => new Date(year, month, 1);

/** Adds months and keeps the day inside the target month (Jan 31 + 1 month is Feb 29, not Mar 2). */
const addMonths = (date: Date, months: number) => {
  const target = firstOfMonth(date.getFullYear(), date.getMonth() + months);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
};

/** ISO 8601 week number. */
const isoWeek = (date: Date) => {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const yearStart = Date.UTC(day.getUTCFullYear(), 0, 1);
  return Math.ceil(((day.getTime() - yearStart) / 86400000 + 1) / 7);
};

const resolvePresetDate = (value: DatePickerPresetDate | undefined): Date | null =>
  toDate(typeof value === "function" ? value() : value ?? null);

/**
 * DatePicker selects a date, a range, a time, a month or a year from a calendar panel or an inline
 * calendar. In mobile mode (`deviceMode`) the calendar opens in a bottom sheet with touch-sized
 * cells, a horizontal swipe to change the month and Today, Clear and Done actions pinned below it.
 *
 * @part header - Calendar header.
 * @part navButton - Previous/next navigation buttons.
 * @part title - Month and year title.
 * @part table - Calendar grid.
 * @part weekHeader - Week number column header.
 * @part weekday - Weekday label.
 * @part weekNumber - Week number cell.
 * @part day - Day button.
 * @part monthButton - Month picker option.
 * @part yearButton - Year picker option.
 * @part group - One month: header and day grid.
 * @part panel - Calendar panel.
 * @part presets - Quick preset container.
 * @part presetButton - Quick preset button.
 * @part groups - Container of the month calendars.
 * @part time - Time controls container.
 * @part timeSelect - Hour or minute select.
 * @part footer - Footer actions container.
 * @part todayButton - Today action.
 * @part clearButton - Clear action.
 * @part footerContent - Custom footer slot container.
 * @part root - Date picker host.
 * @part input - Text input.
 * @part helper - Helper or error message.
 * @part inline - Inline calendar wrapper.
 * @part label - The label of the field (`label`).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 * @slot footer - Custom content rendered at the bottom of the calendar panel, below the Today and
 * Clear actions.
 */
@Component({
  tag: "any-date-picker",
  styleUrl: "date-picker.scss",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  shadow: true,
})
export class DatePicker {
  @Element() private element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** Selected date, or an array of two dates in range mode. */
  @Prop({ mutable: true }) value: Date | Date[] | string | null = null;

  /** Single date or date range selection. */
  @Prop() selectionMode: "single" | "range" = "single";

  /**
   * Label of the field: it names the field for screen readers and stands above it, or in it with
   * `floatLabel`.
   */
  @Prop() label: string = null;

  /**
   * Floats the label: it lies in the empty field like a placeholder and moves out of the way on
   * focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave
   * about 1.25rem there, `on` on its top border and `in` inside a taller box.
   */
  @Prop() floatLabel: boolean | "over" | "in" | "on" = false;

  /**
   * How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`.
   * With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing`
   * set the duration and the easing.
   */
  @Prop() floatLabelAnimation: "slide" | "fade" | "none" = "slide";

  /** Input placeholder. */
  @Prop() placeholder: string = "Select a date";

  /** Disables the date picker. */
  @Prop() disabled: boolean = false;

  /**
   * The name of the control, which is submitted with the form data. The value is sent as
   * `YYYY-MM-DD`, with `showTime` as `YYYY-MM-DDTHH:mm`, with `timeOnly` as `HH:mm`, in the
   * `month` view as `YYYY-MM` and in the `year` view as `YYYY` (the formats of the native date
   * inputs); a range sends its start and end joined with a comma. A disabled date picker is left out.
   */
  @Prop() name: string;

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
  @Prop({ mutable: true }) showButtonBar: boolean = true;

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

  /**
   * Quick presets shown above the calendar. In range mode a preset can provide an end date.
   * `start` and `end` may be functions, so relative ranges are computed when the preset is clicked.
   */
  @Prop() presets: DatePickerPreset[] = [];

  /** Number of months shown side by side (1–12). */
  @Prop() numberOfMonths: number = 1;

  /** Shows the ISO 8601 week number in front of every calendar row. */
  @Prop() showWeek: boolean = false;

  /** Header of the week number column. */
  @Prop() weekHeader: string = "Wk";

  /**
   * Renders the content of every day button. It receives the day and its state and returns text,
   * a new DOM node, or `null` for the default day number.
   */
  @Prop() dateTemplate: DatePickerDateTemplate = null;

  /** Input id used by an optional external label. */
  @Prop() inputId: string = `any-date-picker-${Math.random().toString(36).slice(2, 9)}`;

  /** Accessible label for the input. */
  @Prop() ariaLabel: string = "Choose a date";

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /**
   * Where the calendar panel is shown: `self` next to the input, `body` in the
   * browser's top layer, so a scroll container (a table cell, a dialog body)
   * does not clip it.
   */
  @Prop() appendTo: "self" | "body" = "self";

  /** Pass Through options for the date picker sections. */
  @Prop() pt?: AnyDatePickerPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` opens the calendar in a bottom sheet with
   * touch-sized cells and pinned Today/Clear/Done actions, `desktop` in the anchored panel and
   * `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Title of the mobile bottom sheet, also its accessible name. Falls back to "Choose a date"
   * ("Choose a date range", "Choose a time").
   */
  @Prop() header?: string;

  /** Accessible label of the close button in the mobile sheet header. */
  @Prop() closeLabel: string = "Close";

  /** Label of the Done button pinned below the mobile sheet, which closes the calendar. */
  @Prop() doneLabel: string = "Done";

  /** Emitted when the selected date or range changes. */
  @Event() valueChange: EventEmitter<Date | Date[] | null>;

  /** Emitted when the calendar opens or closes. */
  @Event() visibleChange: EventEmitter<boolean>;

  /** Controls calendar visibility. */
  @Prop({ mutable: true }) visible: boolean = false;
  @State() private viewDate = new Date();
  @State() private pendingStart: Date | null = null;
  @State() private hoverDate: Date | null = null;
  @State() private viewMode: PanelView = "days";
  @State() private focusedDate: Date | null = null;
  @State() private hasFooterContent = false;
  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["showButtonBar"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => {
      // A presentation change closes an open calendar.
      if (mode !== this.resolvedDeviceMode) this.closePanel();
      this.resolvedDeviceMode = mode;
    },
    () => this.element
  );

  /** Start of a touch swipe over the calendar (mobile). */
  private swipeStart: { x: number; y: number } | null = null;

  private isUnstyled = false;
  private focusPending = false;

  private initialViewMode(): PanelView {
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
    this.hasFooterContent = !!directChild(this.element, '[slot="footer"]');
  }

  private onFooterSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.hasFooterContent = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || !!node.textContent?.trim());
  };

  componentDidRender() {
    if (this.focusPending) {
      this.focusPending = false;
      this.focusFocusedDay();
    }
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  connectedCallback() {
    this.falseAttributes.connect();
    this.deviceModeController.connect();
    this.fieldSlotsController.connect();
  }

  disconnectedCallback() {
    this.falseAttributes.disconnect();
    this.removeDocumentListener();
    this.deviceModeController.disconnect();
    this.fieldSlotsController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Mobile: a touch swipe starts over the calendar. */
  private onSwipeStart = (event: PointerEvent) => {
    if (!this.isMobile || event.pointerType === "mouse" || !event.isPrimary) return;
    this.swipeStart = { x: event.clientX, y: event.clientY };
  };

  /**
   * Mobile: a horizontal swipe changes the month (the year, or the decade, in the month and
   * year views); a swipe left goes forward. Vertical moves scroll the sheet.
   */
  private onSwipeEnd = (event: PointerEvent) => {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) this.goNext();
    else this.goPrev();
  };

  private onSwipeCancel = () => {
    this.swipeStart = null;
  };

  private onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.visible) return;
    if (!event.composedPath().includes(this.element)) {
      this.closePanel();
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
    if (this.disabled || this.readonly) this.closePanel();
  }

  @Watch("value")
  valueChanged() {
    const start = this.rangeValue()[0];
    if (start) this.ensureVisible(start);
  }

  @Watch("view")
  viewChanged() {
    this.viewMode = this.initialViewMode();
  }

  /** Opens the calendar. */
  @Method()
  async open() {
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
  @Method()
  async close() {
    this.closePanel();
  }

  /** Toggles the calendar. */
  @Method()
  async toggle() {
    if (this.disabled || this.readonly || this.inline) return;
    if (this.visible) this.closePanel();
    else await this.open();
  }

  /** Clears the selected value. */
  @Method()
  async clear() {
    if (this.disabled || this.readonly) return;
    this.pendingStart = null;
    this.hoverDate = null;
    this.focusedDate = this.defaultFocusDate();
    this.value = this.selectionMode === "range" ? [] : null;
    this.valueChange.emit(this.value);
  }

  private closePanel() {
    if (this.inline || !this.visible) return;
    this.visible = false;
    this.removeDocumentListener();
    this.visibleChange.emit(false);
  }

  /** Accessible name of the calendar panel (and the default mobile sheet title). */
  private panelLabel(): string {
    if (this.timeOnly) return "Choose a time";
    return this.selectionMode === "range" ? "Choose a date range" : "Choose a date";
  }

  /** Pass Through of the mobile sheet, forwarded to `any-overlay`. */
  private sheetPT() {
    const globalPT = config.get("pt", {});
    const context = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, opened: this.visible },
      instance: this,
    };
    return Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("date-picker", section, this.pt, context, globalPT),
      ])
    );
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
    this.focusedDate = day;
    if (this.selectionMode === "single") {
      this.value = selected;
      this.ensureVisible(day);
      this.valueChange.emit(this.value);
      this.closePanel();
      return;
    }

    const current = this.rangeValue();
    if (!this.pendingStart || current.length === 2) {
      this.pendingStart = day;
      this.hoverDate = null;
      this.value = [selected];
      this.ensureVisible(day);
      return;
    }

    const start = this.withTime(this.pendingStart);
    const end = selected;
    const range = start <= end ? [start, end] : [end, start];
    this.pendingStart = null;
    this.hoverDate = null;
    this.value = range;
    this.ensureVisible(day);
    this.valueChange.emit(this.value);
    this.closePanel();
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
    this.closePanel();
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
    this.ensureVisible(startOfDay(next));
    this.valueChange.emit(this.value);
  }

  private timeDate(): Date {
    return this.rawRangeValue()[0] ?? new Date();
  }

  private timeParts(): [number, number] {
    const date = this.timeDate();
    return [date.getHours(), date.getMinutes()];
  }

  private presetRange(preset: DatePickerPreset): Date[] {
    const start = resolvePresetDate(preset?.start);
    if (!start) return [];
    const end = this.selectionMode === "range" ? resolvePresetDate(preset.end) : null;
    if (!end) return [start];
    return start <= end ? [start, end] : [end, start];
  }

  private isActivePreset(preset: DatePickerPreset): boolean {
    const range = this.presetRange(preset);
    const value = this.rangeValue();
    return (
      range.length > 0 &&
      range.length === value.length &&
      range.every((date, index) => sameDay(date, value[index]))
    );
  }

  private selectPreset(preset: DatePickerPreset) {
    if (this.disabled || this.readonly) return;
    const start = resolvePresetDate(preset.start);
    if (!start) return;
    const end = preset.end ? resolvePresetDate(preset.end) : null;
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
    this.closePanel();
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

  private titleLabel(month: Date): string {
    if (this.viewMode === "months") {
      return String(this.viewDate.getFullYear());
    }
    if (this.viewMode === "years") {
      const start = Math.floor(this.viewDate.getFullYear() / 10) * 10;
      return `${start} – ${start + 9}`;
    }
    return this.monthYearLabel(month);
  }

  private cycleView(month: Date) {
    // The month and year grids replace the calendars; start them from the clicked month.
    if (this.viewMode === "days") this.viewDate = month;
    this.viewMode =
      this.viewMode === "days"
        ? "months"
        : this.viewMode === "months"
          ? "years"
          : "days";
  }

  /** How many months the day view shows. */
  private monthCount(): number {
    const count = Math.floor(Number(this.numberOfMonths));
    return Number.isFinite(count) && count > 1 ? Math.min(count, MAX_MONTHS) : 1;
  }

  /** The first day of every month the day view shows. */
  private visibleMonths(): Date[] {
    return Array.from({ length: this.monthCount() }, (_, index) =>
      firstOfMonth(this.viewDate.getFullYear(), this.viewDate.getMonth() + index)
    );
  }

  private monthOffset(date: Date): number {
    return (
      (date.getFullYear() - this.viewDate.getFullYear()) * 12 +
      date.getMonth() -
      this.viewDate.getMonth()
    );
  }

  private isVisibleMonth(date: Date): boolean {
    const offset = this.monthOffset(date);
    return offset >= 0 && offset < this.monthCount();
  }

  /** Scrolls the calendars only when the date is outside the visible months. */
  private ensureVisible(date: Date) {
    const offset = this.monthOffset(date);
    if (offset < 0) {
      this.viewDate = firstOfMonth(date.getFullYear(), date.getMonth());
    } else if (offset >= this.monthCount()) {
      this.viewDate = firstOfMonth(date.getFullYear(), date.getMonth() - this.monthCount() + 1);
    }
  }

  /** The day that owns the grid's single tab stop. */
  private rovingDate(): Date {
    const focused = this.focusedDate;
    if (focused && this.isVisibleMonth(focused)) return focused;
    const value = this.rangeValue().find((date) => this.isVisibleMonth(date));
    if (value) return value;
    const today = startOfDay(new Date());
    if (this.isVisibleMonth(today)) return today;
    return firstOfMonth(this.viewDate.getFullYear(), this.viewDate.getMonth());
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

  private monthYearLabel(month: Date): string {
    return new Intl.DateTimeFormat(this.locale, {
      month: "long",
      year: "numeric",
    }).format(month);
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

  private calendarDays(month: Date): Date[] {
    const first = firstOfMonth(month.getFullYear(), month.getMonth());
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

  /** The value in the form data (see `name`). */
  private formValue(): string {
    const pad = (value: number, length = 2) => String(value).padStart(length, "0");
    const format = (date: Date) => {
      const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
      if (this.timeOnly) return time;
      if (this.view === "year") return pad(date.getFullYear(), 4);
      if (this.view === "month") return day.slice(0, 7);
      return this.showTime ? `${day}T${time}` : day;
    };
    return this.rawRangeValue().map(format).join(",");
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
      const target = (
        this.viewMode === "days"
          ? this.element.shadowRoot?.querySelector(
              `[data-date="${dateKey(this.focusedDate ?? this.defaultFocusDate())}"]`
            )
          : this.element.shadowRoot?.querySelector('.any-date-picker-grid-item[tabindex="0"]')
      ) as HTMLElement;
      if (!target || target.offsetParent === null) return false;
      target.focus();
      return true;
    };
    focus();
  }

  /**
   * The popup panel can only take the focus once the overlay shows it, which
   * takes as many frames as the device needs (a fixed delay lost the focus on a
   * slow one), so the open focus waits for the overlay's show events. Events
   * from overlays nested in the panel are ignored; a day the user already
   * reached with the arrow keys keeps the focus.
   */
  private onOverlayShow = (event: CustomEvent) => {
    if (event.target !== event.currentTarget || !this.visible) return;
    const active = this.element.shadowRoot?.activeElement as HTMLElement;
    if (active?.matches?.(".any-date-picker-grid-item, [data-date]")) return;
    this.focusFocusedDay();
  };

  private moveFocusedDay(date: Date, days = 0, months = 0) {
    let target = months
      ? addMonths(date, months)
      : new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    // Arrow keys skip disabled days in the same direction; stop at min/max.
    if (days) {
      const min = toDate(this.minDate);
      const max = toDate(this.maxDate);
      for (let step = 0; step < 62 && this.isDisabledDate(target); step++) {
        if ((min && target < min) || (max && target > max)) break;
        target = new Date(target.getFullYear(), target.getMonth(), target.getDate() + days);
      }
    }
    if (this.isDisabledDate(target)) return;
    this.focusedDate = target;
    this.ensureVisible(target);
    this.previewRange(target);
    this.focusPending = true;
    this.focusFocusedDay();
  }

  /** While a range is half selected, the hovered or focused day previews its end. */
  private previewRange(date: Date) {
    if (
      this.selectionMode === "range" &&
      this.pendingStart &&
      this.rangeValue().length < 2
    ) {
      this.hoverDate = date;
    }
  }

  /** Mobile: the Done button closes the sheet; focus returns to the input. */
  private onDoneClick() {
    this.closeFromPanel();
  }

  private closeFromPanel() {
    this.closePanel();
    (this.element.shadowRoot?.querySelector(".any-date-picker-input") as HTMLElement)?.focus();
  }

  /** Arrow keys, Home and End move between the month or year buttons. */
  private handleGridKeyDown(event: KeyboardEvent, columns: number) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.closeFromPanel();
      return;
    }
    const items = Array.from(
      (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(
        ".any-date-picker-grid-item"
      )
    );
    const index = items.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - columns,
      ArrowDown: index + columns,
      Home: 0,
      End: items.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = moves[event.key];
    if (next >= 0 && next < items.length) items[next].focus();
  }

  private handleDayKeyDown(event: KeyboardEvent, date: Date) {
    this.focusedDate = date;
    const weekStart =
      (date.getDay() - this.firstDayOfWeek + 7) % 7;
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        this.closeFromPanel();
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
        this.moveFocusedDay(date, 0, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        event.preventDefault();
        this.moveFocusedDay(date, 0, event.shiftKey ? 12 : 1);
        break;
    }
  }
  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "date-picker",
        name,
        this.pt,
        { props: this, state: { deviceMode: this.resolvedDeviceMode, ...state }, instance: this },
        config.get("pt", {})
      )
    );
  }

  private dateMeta(date: Date, month: Date): DatePickerDateMeta {
    return {
      date,
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      today: sameDay(date, new Date()),
      selected: this.isSelected(date),
      inRange: this.isInRange(date),
      disabled: this.isDisabledDate(date),
      otherMonth: date.getMonth() !== month.getMonth(),
    };
  }

  private renderDayContent(meta: DatePickerDateMeta) {
    const content = this.dateTemplate ? this.dateTemplate(meta) : null;
    if (content === null || content === undefined || content === "") {
      return meta.day;
    }
    if (typeof Node !== "undefined" && content instanceof Node) {
      return (
        <span
          key="node"
          class="any-date-picker-day-content"
          ref={(element) => element?.replaceChildren(content)}
        ></span>
      );
    }
    return (
      <span key="text" class="any-date-picker-day-content">
        {String(content)}
      </span>
    );
  }

  private renderHeader(month: Date, first: boolean, last: boolean) {
    const headerPT = this.section("header");
    const titlePT = this.section("title");
    const navPT = this.section("navButton");
    const unit = this.viewMode === "years" ? "decade" : this.viewMode === "months" ? "year" : "month";
    return (
      <div
        {...headerPT.attrs}
        part={classNames("header", headerPT.part)}
        class={classNames("any-date-picker-header", headerPT.class)}
      >
        {first ? (
          <button
            {...navPT.attrs}
            type="button"
            part={classNames("navButton", navPT.part)}
            class={classNames("any-date-picker-nav", navPT.class)}
            aria-label={`Previous ${unit}`}
            onClick={() => this.goPrev()}
          >
            ‹
          </button>
        ) : (
          <span class="any-date-picker-nav any-date-picker-nav-spacer" aria-hidden="true"></span>
        )}
        <button
          {...titlePT.attrs}
          type="button"
          part={classNames("title", titlePT.part)}
          class={classNames("any-date-picker-title", titlePT.class)}
          aria-label={this.viewMode === "days" ? `${this.monthYearLabel(month)}, choose month and year` : "Choose month and year"}
          onClick={() => this.cycleView(month)}
        >
          {this.titleLabel(month)}
        </button>
        {last ? (
          <button
            {...navPT.attrs}
            type="button"
            part={classNames("navButton", navPT.part)}
            class={classNames("any-date-picker-nav", navPT.class)}
            aria-label={`Next ${unit}`}
            onClick={() => this.goNext()}
          >
            ›
          </button>
        ) : (
          <span class="any-date-picker-nav any-date-picker-nav-spacer" aria-hidden="true"></span>
        )}
      </div>
    );
  }

  private renderDays(month: Date) {
    const tablePT = this.section("table");
    const weekdayPT = this.section("weekday");
    const weekHeaderPT = this.section("weekHeader");
    const weekNumberPT = this.section("weekNumber");
    const dayPT = this.section("day");
    const daySelectedPT = this.section("daySelected");
    const dayRangePT = this.section("dayRange");
    const multiple = this.monthCount() > 1;
    const roving = this.rovingDate();
    const days = this.calendarDays(month);

    return (
      <table
        {...tablePT.attrs}
        part={classNames("table", tablePT.part)}
        class={classNames("any-date-picker-table", tablePT.class)}
        role="grid"
        aria-label={this.monthYearLabel(month)}
        onMouseLeave={() => (this.hoverDate = null)}
      >
        <thead>
          <tr>
            {this.showWeek && (
              <th
                {...weekHeaderPT.attrs}
                part={classNames("weekHeader", weekHeaderPT.part)}
                class={classNames("any-date-picker-weekday any-date-picker-week-header", weekHeaderPT.class)}
                scope="col"
              >
                {this.weekHeader}
              </th>
            )}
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
          {Array.from({ length: 6 }, (_, week) => {
            const row = days.slice(week * 7, week * 7 + 7);
            const thursday = row.find((date) => date.getDay() === 4) ?? row[0];
            const emptyRow = multiple && row.every((date) => date.getMonth() !== month.getMonth());
            return (
              <tr key={week}>
                {this.showWeek && (
                  <th
                    {...weekNumberPT.attrs}
                    part={classNames("weekNumber", weekNumberPT.part)}
                    class={classNames("any-date-picker-week-number", weekNumberPT.class)}
                    scope="row"
                    aria-label={emptyRow ? undefined : `Week ${isoWeek(thursday)}`}
                  >
                    {emptyRow ? "" : isoWeek(thursday)}
                  </th>
                )}
                {row.map((date) => {
                  const meta = this.dateMeta(date, month);
                  // Next to another month the adjacent days are already shown there.
                  if (multiple && meta.otherMonth) {
                    return <td key={dateKey(date)} class="any-date-picker-day-empty" aria-hidden="true"></td>;
                  }
                  const { selected, inRange, today, otherMonth } = meta;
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
                          today && "any-date-picker-day-today",
                          this.dateTemplate && "any-date-picker-day-templated"
                        )}
                        disabled={meta.disabled}
                        data-date={dateKey(date)}
                        tabIndex={sameDay(date, roving) ? 0 : -1}
                        // The sheet focuses the roving day when it opens (mobile).
                        autoFocus={this.isMobile && sameDay(date, roving) ? true : undefined}
                        aria-label={this.formatDate(date)}
                        aria-current={today ? "date" : undefined}
                        aria-selected={`${selected || inRange}`}
                        onFocus={() => {
                          this.focusedDate = date;
                          this.previewRange(date);
                        }}
                        onKeyDown={(event) => this.handleDayKeyDown(event, date)}
                        onMouseEnter={() => this.previewRange(date)}
                        onClick={() => this.selectDate(date)}
                      >
                        {this.renderDayContent(meta)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  private renderMonths() {
    const monthPT = this.section("monthButton");
    const active = this.viewDate.getMonth();
    return (
      <div
        class="any-date-picker-grid any-date-picker-months"
        onKeyDown={(event) => this.handleGridKeyDown(event, 3)}
      >
        {Array.from({ length: 12 }, (_, month) => (
          <button
            {...monthPT.attrs}
            type="button"
            part={classNames("monthButton", monthPT.part)}
            class={classNames(
              "any-date-picker-grid-item",
              monthPT.class,
              month === active && "any-date-picker-grid-item-active"
            )}
            tabIndex={month === active ? 0 : -1}
            autoFocus={this.isMobile && month === active ? true : undefined}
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
    );
  }

  private renderYears() {
    const yearPT = this.section("yearButton");
    const active = this.viewDate.getFullYear();
    return (
      <div
        class="any-date-picker-grid any-date-picker-years"
        onKeyDown={(event) => this.handleGridKeyDown(event, 4)}
      >
        {this.years().map((year) => (
          <button
            {...yearPT.attrs}
            type="button"
            part={classNames("yearButton", yearPT.part)}
            class={classNames(
              "any-date-picker-grid-item",
              yearPT.class,
              year === active && "any-date-picker-grid-item-active"
            )}
            tabIndex={year === active ? 0 : -1}
            autoFocus={this.isMobile && year === active ? true : undefined}
            onClick={() => this.chooseYear(year)}
          >
            {year}
          </button>
        ))}
      </div>
    );
  }

  private renderGroup(month: Date, index: number, count: number) {
    const first = index === 0;
    // Side by side, the last month has the Next button; stacked (mobile), the
    // first month has both, so the navigation stays at the top of the sheet.
    const last = this.isMobile ? first : index === count - 1;
    const groupPT = this.section("group");
    return (
      <div
        {...groupPT.attrs}
        key={index}
        part={classNames("group", groupPT.part)}
        class={classNames("any-date-picker-group", groupPT.class)}
      >
        {this.renderHeader(month, first, last)}
        {this.viewMode === "days" && this.renderDays(month)}
        {this.viewMode === "months" && this.renderMonths()}
        {this.viewMode === "years" && this.renderYears()}
      </div>
    );
  }

  private renderPanel() {
    const panelPT = this.section("panel");
    const presetsPT = this.section("presets");
    const presetPT = this.section("presetButton");
    const groupsPT = this.section("groups");
    const footerPT = this.section("footer");
    const todayPT = this.section("todayButton");
    const clearPT = this.section("clearButton");
    const footerContentPT = this.section("footerContent");
    const timePT = this.section("time");
    const timeSelectPT = this.section("timeSelect");
    const [, timeMinute] = this.timeParts();
    const months = this.viewMode === "days" ? this.visibleMonths() : [this.viewDate];

    return (
          <div
            {...panelPT.attrs}
            part={classNames("panel", panelPT.part)}
            class={classNames(
              "any-date-picker-panel",
              months.length > 1 && "any-date-picker-panel-multiple",
              this.showWeek && "any-date-picker-panel-week",
              panelPT.class
            )}
            role="dialog"
            aria-modal="false"
            aria-label={this.panelLabel()}
          >
            {!this.timeOnly && this.presets?.length > 0 && (
              <div
                {...presetsPT.attrs}
                part={classNames("presets", presetsPT.part)}
                class={classNames("any-date-picker-presets", presetsPT.class)}
              >
                {this.presets.map((preset) => {
                  const active = this.isActivePreset(preset);
                  return (
                    <button
                      {...presetPT.attrs}
                      type="button"
                      part={classNames("presetButton", presetPT.part)}
                      class={classNames(
                        "any-date-picker-preset",
                        active && "any-date-picker-preset-active",
                        presetPT.class
                      )}
                      aria-pressed={`${active}`}
                      onClick={() => this.selectPreset(preset)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}

            {!this.timeOnly && (
              <div
                {...groupsPT.attrs}
                part={classNames("groups", groupsPT.part)}
                class={classNames("any-date-picker-groups", groupsPT.class)}
                onPointerDown={this.onSwipeStart}
                onPointerUp={this.onSwipeEnd}
                onPointerCancel={this.onSwipeCancel}
              >
                {months.map((month, index) =>
                  this.renderGroup(month, index, months.length)
                )}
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

            {this.showButtonBar && !this.inSheet() && (
              <div
                {...footerPT.attrs}
                part={classNames("footer", footerPT.part)}
                class={classNames("any-date-picker-footer", footerPT.class)}
              >
                {!this.timeOnly && (
                <button
                  {...todayPT.attrs}
                  type="button"
                  part={classNames("todayButton", todayPT.part)}
                  class={classNames("any-date-picker-action", todayPT.class)}
                  onClick={() => this.selectToday()}
                >
                  Today
                </button>
                )}
                <button
                  {...clearPT.attrs}
                  type="button"
                  part={classNames("clearButton", clearPT.part)}
                  class={classNames("any-date-picker-action", clearPT.class)}
                  onClick={() => this.clear()}
                >
                  Clear
                </button>
              </div>
            )}

            <div
              {...footerContentPT.attrs}
              part={classNames("footerContent", footerContentPT.part)}
              class={classNames("any-date-picker-footer-content", footerContentPT.class)}
              hidden={!this.hasFooterContent}
            >
              <slot name="footer" onSlotchange={this.onFooterSlotChange} />
            </div>
          </div>
    );
  }

  /** Whether the calendar is presented in the mobile bottom sheet (not inline). */
  private inSheet() {
    return this.isMobile && !this.inline;
  }

  /** Mobile: Today, Clear and Done, pinned below the sheet content (`footer` slot of the sheet). */
  private renderSheetFooter() {
    const footerPT = this.section("footer");
    const todayPT = this.section("todayButton");
    const clearPT = this.section("clearButton");
    const donePT = this.section("doneButton");
    return (
      <div
        {...footerPT.attrs}
        slot="footer"
        part={classNames("footer", footerPT.part)}
        class={classNames("any-date-picker-sheet-footer", footerPT.class)}
      >
        {this.showButtonBar && !this.timeOnly && (
          <any-button
            {...todayPT.attrs}
            class={classNames("any-date-picker-sheet-action", todayPT.class)}
            styleClass="any-button-text"
            label="Today"
            deviceMode="mobile"
            unstyled={this.isUnstyled}
            onClick={() => this.selectToday()}
          ></any-button>
        )}
        {this.showButtonBar && (
          <any-button
            {...clearPT.attrs}
            class={classNames("any-date-picker-sheet-action", clearPT.class)}
            styleClass="any-button-text"
            label="Clear"
            deviceMode="mobile"
            unstyled={this.isUnstyled}
            onClick={() => this.clear()}
          ></any-button>
        )}
        <any-button
          {...donePT.attrs}
          class={classNames("any-date-picker-sheet-action any-date-picker-done", donePT.class)}
          label={this.doneLabel}
          deviceMode="mobile"
          unstyled={this.isUnstyled}
          onClick={() => this.onDoneClick()}
        ></any-button>
      </div>
    );
  }

  render() {
    setFormValue(this.internals, this.name, this.formValue(), this.disabled);
    const rootPT = this.section("root");
    const inputPT = this.section("input");
    const inlinePT = this.section("inline");
    const helperPT = this.section("helper");
    const label = {
      label: this.label,
      // an inline calendar has no box to float in
      floatLabel: this.inline ? false : this.floatLabel,
      htmlFor: this.inline ? undefined : this.inputId,
      pt: this.section("label"),
      focus: () => this.element.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input")?.focus(),
    };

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
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        {renderStaticLabel(label)}
        {!this.inline && (
        <div
          class={classNames(
            "any-date-picker-input-wrap",
            fieldClasses({
              label: this.label,
              floatLabel: this.floatLabel,
              animation: this.floatLabelAnimation,
              slots: this.fieldSlots,
              filled: !!this.formatValue(),
              opened: this.visible,
            })
          )}
        >
          {renderFloatLabel(label)}
          {renderFieldSlot("fieldStart", this.fieldSlots, this.section("fieldStart"))}
          <input
            {...inputPT.attrs}
            id={this.inputId}
            part={classNames("input", inputPT.part)}
            class={classNames("any-date-picker-input any-inputtext any-corner-all any-field-control", this.invalid && "any-invalid", inputPT.class)}
            type="text"
            readonly
            value={this.formatValue()}
            placeholder={this.timeOnly && this.placeholder === "Select a date" ? "Select a time" : this.placeholder}
            disabled={this.disabled}
            // the label names the field, unless the page set its own text
            aria-label={this.label && this.ariaLabel === "Choose a date" ? undefined : this.ariaLabel}
            aria-haspopup="dialog"
            aria-expanded={`${this.visible}`}
            aria-invalid={this.invalid ? "true" : undefined}
            aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
            required={this.required}
            onClick={() => this.toggle()}
            onKeyDown={(event) => {
              if (event.key === "Escape" && this.visible) {
                // Handled: an editor around the picker must not cancel too.
                event.preventDefault();
                this.closePanel();
              }
              if (event.key === "Enter" || event.key === "ArrowDown") {
                event.preventDefault();
                this.open();
              }
            }}
          />
          {renderFieldSlot("fieldEnd", this.fieldSlots, this.section("fieldEnd"))}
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
            {...helperPT.attrs}
            id={`${this.inputId}-helper`}
            part={classNames("helper", helperPT.part)}
            class={classNames("any-date-picker-helper", this.invalid && "any-invalid-helper", helperPT.class)}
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
            appendTo={this.appendTo}
            showAnimation="fadeScaleIn"
            hideAnimation="fadeScaleOut"
            deviceMode={this.resolvedDeviceMode}
            header={this.isMobile ? this.header ?? (this.label || this.panelLabel()) : undefined}
            showClose={this.isMobile}
            closeLabel={this.closeLabel}
            pt={this.isMobile ? this.sheetPT() : undefined}
            unstyled={this.isMobile ? this.isUnstyled : undefined}
            onAOnDismiss={() => this.closePanel()}
            onAOnShowStart={this.onOverlayShow}
            onAOnShow={this.onOverlayShow}
          >
            {this.renderPanel()}
            {this.inSheet() && this.renderSheetFooter()}
          </any-overlay>
        )}
      </Host>
    );
  }
}
