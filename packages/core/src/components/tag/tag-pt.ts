import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the tag.
 */
export interface AnyTagPassThroughOptions extends PTOptions {
  /** The tag element. */
  root?: PTSection;
  /** The icon. */
  icon?: PTSection;
  /** The value or the slotted content. */
  label?: PTSection;
}
