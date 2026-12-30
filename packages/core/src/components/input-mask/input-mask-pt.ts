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
}
