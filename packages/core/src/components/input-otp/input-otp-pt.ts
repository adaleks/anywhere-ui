import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the one-time code input.
 */
export interface AnyInputOtpPassThroughOptions extends PTOptions {
  /** The component root, the group of cells. */
  root?: PTSection;
  /** Every cell, a native input for one character. */
  cell?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
