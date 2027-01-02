import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the password.
 */
export interface AnyPasswordPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The password input. */
  input?: PTSection;
  /** The show/hide button in the field (`toggleMask`). */
  toggle?: PTSection;
  /** The strength feedback: a floating panel, inline under the field in mobile mode (`feedback`). */
  panel?: PTSection;
  /** The track of the strength meter. */
  meter?: PTSection;
  /** The filled part of the meter, sized and colored by the strength. */
  meterLabel?: PTSection;
  /** The strength text (the prompt before anything is typed), announced politely. */
  info?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
  /** The label of the field. */
  label?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
