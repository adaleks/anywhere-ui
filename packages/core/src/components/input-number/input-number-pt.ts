import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the input number.
 */
export interface AnyInputNumberPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The stacked button group. */
  buttonGroup?: PTSection;
  /** The increment button wrapper. */
  upButton?: PTSection;
  /** The decrement button wrapper. */
  downButton?: PTSection;
}
