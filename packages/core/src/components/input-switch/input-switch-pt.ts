import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the input switch.
 */
export interface AnyInputSwitchPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The native checkbox input. */
  input?: PTSection;
  /** The visual slider. */
  slider?: PTSection;
}
