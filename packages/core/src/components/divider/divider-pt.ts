import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyDividerPassThroughOptions extends PTOptions {
  /** The separator element. */
  root?: PTSection;
  /** The lines before and after the content (one line without content). */
  line?: PTSection;
  /** The slotted content. */
  content?: PTSection;
}
