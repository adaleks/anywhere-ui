import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the dropdown.
 */
export interface AnyDropdownPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The selected value label. */
  label?: PTSection;
  /** The trigger container. */
  trigger?: PTSection;
  /** The overlay panel. */
  panel?: PTSection;
}
