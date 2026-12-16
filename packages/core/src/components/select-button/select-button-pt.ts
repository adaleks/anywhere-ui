import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the select button.
 */
export interface AnySelectButtonPassThroughOptions extends PTOptions {
  /** The button group. */
  root?: PTSection;
  /**
   * Each option button. A function receives `state.option`, `state.index`,
   * `state.selected` and `state.disabled`.
   */
  button?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
