import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the context menu.
 */
export interface AnyContextMenuPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Overlay panel. */
  panel?: PTSection;
}
