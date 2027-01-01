import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyToolbarPassThroughOptions extends PTOptions {
  /** The toolbar element (`role="toolbar"`). */
  root?: PTSection;
  /** The group at the start (the `start` slot and the content without a slot). */
  start?: PTSection;
  /** The group in the middle (the `center` slot). */
  center?: PTSection;
  /** The group at the end (the `end` slot). */
  end?: PTSection;
}
