import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyProgressSpinnerPassThroughOptions extends PTOptions {
  /** The spinner, the `progressbar` element. */
  root?: PTSection;
  /** The rotating SVG. */
  svg?: PTSection;
  /** The faint full ring behind the arc. */
  track?: PTSection;
  /** The moving arc. */
  circle?: PTSection;
}
