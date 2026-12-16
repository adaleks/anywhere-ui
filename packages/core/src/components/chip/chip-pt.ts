import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the chip.
 */
export interface AnyChipPassThroughOptions extends PTOptions {
  /** The chip element. */
  root?: PTSection;
  /** The image. */
  image?: PTSection;
  /** The icon. */
  icon?: PTSection;
  /** The label or the slotted content. */
  label?: PTSection;
  /** The remove button. */
  removeIcon?: PTSection;
}
