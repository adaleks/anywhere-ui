import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the drawer.
 */
export interface AnyDrawerPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Backdrop element. */
  mask?: PTSection;
  /** Panel. */
  panel?: PTSection;
  /** Header. */
  header?: PTSection;
  /** Header title. */
  title?: PTSection;
  /** Close button. */
  closeButton?: PTSection;
  /** Content area. */
  content?: PTSection;
  /** Footer. */
  footer?: PTSection;
}
