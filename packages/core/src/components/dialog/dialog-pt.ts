import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the dialog.
 */
export interface AnyDialogPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Backdrop element. */
  mask?: PTSection;
  /** Panel wrapper. */
  wrapper?: PTSection;
  /** Dialog panel. */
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
