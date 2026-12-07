import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the checkbox.
 */
export interface AnyCheckboxPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The native checkbox input. */
  input?: PTSection;
  /** The visual checkbox box. */
  box?: PTSection;
  /** The check icon. */
  icon?: PTSection;
  /** The label. */
  label?: PTSection;
}
