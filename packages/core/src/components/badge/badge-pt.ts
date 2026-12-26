import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the badge.
 */
export interface AnyBadgePassThroughOptions extends PTOptions {
  /** The badge host. */
  root?: PTSection;
  /** The badge element with the value (or the dot). */
  badge?: PTSection;
}
