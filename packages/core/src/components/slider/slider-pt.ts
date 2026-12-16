import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the slider.
 */
export interface AnySliderPassThroughOptions extends PTOptions {
  /** The slider wrapper. */
  root?: PTSection;
  /** The full track. */
  track?: PTSection;
  /** The filled part of the track. */
  range?: PTSection;
  /** Each handle. A function receives `state.index` and `state.value`. */
  handle?: PTSection;
  /** The value label of a handle. */
  tooltip?: PTSection;
  /** Each tick mark. A function receives `state.tick`. */
  tick?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
}
