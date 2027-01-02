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
  /** The label (of the inner `any-input-text`). */
  label?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
