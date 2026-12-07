import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the radio button.
 */
export interface AnyRadioButtonPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The native radio input. */
  input?: PTSection;
  /** The visual radio box. */
  box?: PTSection;
  /** The inner radio icon. */
  icon?: PTSection;
  /** The label. */
  label?: PTSection;
}
