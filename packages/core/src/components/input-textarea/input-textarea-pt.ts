import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the input textarea.
 */
export interface AnyInputTextareaPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The wrapper around the label and textarea. */
  wrapper?: PTSection;
  /** The label. */
  label?: PTSection;
  /** The native textarea. */
  textarea?: PTSection;
}
