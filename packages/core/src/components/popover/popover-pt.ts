import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the popover.
 */
export interface AnyPopoverPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Trigger wrapper. */
  trigger?: PTSection;
  /** Popover panel. */
  panel?: PTSection;
  /** Arrow. */
  arrow?: PTSection;
  /** Content area. */
  content?: PTSection;
}
