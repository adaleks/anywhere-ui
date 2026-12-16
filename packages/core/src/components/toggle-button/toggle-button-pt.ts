import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the toggle button.
 */
export interface AnyToggleButtonPassThroughOptions extends PTOptions {
  /** The native button. */
  root?: PTSection;
  /** The state icon. */
  icon?: PTSection;
  /** The state label. */
  label?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
