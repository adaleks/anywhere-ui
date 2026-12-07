import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the radio group.
 */
export interface AnyRadioGroupPassThroughOptions extends PTOptions {
  /** The component host. */
  root?: PTSection;
}
