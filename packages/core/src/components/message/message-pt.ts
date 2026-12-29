import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the message.
 */
export interface AnyMessagePassThroughOptions extends PTOptions {
  /** The message box. */
  root?: PTSection;
  /** The severity icon. */
  icon?: PTSection;
  /** The text or the slotted content. */
  content?: PTSection;
  /** The close button (`closable`). */
  closeButton?: PTSection;
}
