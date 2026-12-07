import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the multiselect.
 */
export interface AnyMultiselectPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The selected values label. */
  label?: PTSection;
  /** The trigger container. */
  trigger?: PTSection;
  /** The overlay panel. */
  panel?: PTSection;
}
