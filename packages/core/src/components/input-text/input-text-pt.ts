import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the input text.
 */
export interface AnyInputTextPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The wrapper around the input and label. */
  wrapper?: PTSection;
  /** The label. */
  label?: PTSection;
  /** The native input. */
  input?: PTSection;
  /** The left icon wrapper. */
  iconLeft?: PTSection;
  /** The right icon wrapper. */
  iconRight?: PTSection;
}
