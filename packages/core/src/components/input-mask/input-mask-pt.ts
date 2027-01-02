import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the masked input.
 */
export interface AnyInputMaskPassThroughOptions extends PTOptions {
  /** The component root. */
  root?: PTSection;
  /** The masked input. */
  input?: PTSection;
  /** Helper or error text. */
  helper?: PTSection;
  /** The label of the field. */
  label?: PTSection;
  /** The holder of the `fieldStart` slot inside the box. */
  fieldStart?: PTSection;
  /** The holder of the `fieldEnd` slot inside the box. */
  fieldEnd?: PTSection;
}
