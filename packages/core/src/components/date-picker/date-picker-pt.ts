import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the date picker.
 */
export interface AnyDatePickerPassThroughOptions extends PTOptions {
  /** The component host. */
  root?: PTSection;
  /** The text input. */
  input?: PTSection;
  /** The calendar panel. */
  panel?: PTSection;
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
  /** A day cell. */
  day?: PTSection;
  /** A selected day. */
  daySelected?: PTSection;
  /** A day inside the selected range. */
  dayRange?: PTSection;
  /** The footer with today/clear actions. */
  footer?: PTSection;
  /** The today button. */
  todayButton?: PTSection;
  /** The clear button. */
  clearButton?: PTSection;
}
