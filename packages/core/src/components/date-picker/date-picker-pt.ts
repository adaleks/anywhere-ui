import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the date picker.
 */
export interface AnyDatePickerPassThroughOptions extends PTOptions {
  /** The component host. */
  root?: PTSection;
  /** The inline calendar wrapper. */
  inline?: PTSection;
  /** The text input. */
  input?: PTSection;
  /** The calendar panel. */
  panel?: PTSection;
  /** The container of the month calendars. */
  groups?: PTSection;
  /** One month: its header and day grid. */
  group?: PTSection;
  /** The panel header. */
  header?: PTSection;
  /** The month/year title. */
  title?: PTSection;
  /** Previous/next navigation buttons. */
  navButton?: PTSection;
  /** The calendar table. */
  table?: PTSection;
  /** A weekday label. */
  weekday?: PTSection;
  /** The week number column header. */
  weekHeader?: PTSection;
  /** A week number cell. */
  weekNumber?: PTSection;
  /** A day cell. */
  day?: PTSection;
  /** A selected day. */
  daySelected?: PTSection;
  /** A day inside the selected range. */
  dayRange?: PTSection;
  /** The footer with today/clear actions (in mobile mode, the actions pinned below the sheet). */
  footer?: PTSection;
  /** The today button. */
  todayButton?: PTSection;
  /** The clear button. */
  clearButton?: PTSection;
  /** The container of the custom footer slot. */
  footerContent?: PTSection;
  /** Quick preset container. */
  presets?: PTSection;
  /** A quick preset button. */
  presetButton?: PTSection;
  /** The time controls container. */
  time?: PTSection;
  /** An hour or minute select. */
  timeSelect?: PTSection;
  /** A month picker option. */
  monthButton?: PTSection;
  /** A year picker option. */
  yearButton?: PTSection;
  /** The helper or error message. */
  helper?: PTSection;
  /** Mobile: the Done button pinned below the sheet; it closes the calendar. */
  doneButton?: PTSection;
  /** Mobile: dimmed layer behind the sheet; tapping it closes the calendar. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet that holds the calendar. */
  sheet?: PTSection;
  /** Mobile: drag handle; drag it up to expand the sheet, down to shrink or close it. */
  sheetHandle?: PTSection;
  /** Mobile: sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content of the sheet (presets, calendar and time). */
  sheetContent?: PTSection;
  /** Mobile: the sheet footer with the Today, Clear and Done actions. */
  sheetFooter?: PTSection;
  /** The label of the field. */
  label?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
