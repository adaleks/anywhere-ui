/** A date the picker accepts: a Date, an ISO string, or a function resolved when it is used. */
export type DatePickerPresetDate = Date | string | (() => Date | string);

/**
 * A quick preset shown above the calendar. `start` and `end` may be functions, so relative ranges
 * ("Last 7 days") are computed when the preset is clicked instead of when the page loads.
 */
export interface DatePickerPreset {
  label: string;
  start: DatePickerPresetDate;
  end?: DatePickerPresetDate;
}

/** The state of one calendar day, passed to `dateTemplate`. */
export interface DatePickerDateMeta {
  /** The day at midnight local time. */
  date: Date;
  day: number;
  /** Zero-based month. */
  month: number;
  year: number;
  today: boolean;
  selected: boolean;
  /** Inside the selected range or the range preview. */
  inRange: boolean;
  disabled: boolean;
  /** The day belongs to the previous or next month. */
  otherMonth: boolean;
}

/**
 * Renders the content of a day button. Return text, a DOM node (a new node per call), or `null`
 * to keep the default day number. The returned node lives in the picker's shadow root, so style it
 * inline or through `externalStyles`.
 */
export type DatePickerDateTemplate = (meta: DatePickerDateMeta) => string | Node | null | undefined;
