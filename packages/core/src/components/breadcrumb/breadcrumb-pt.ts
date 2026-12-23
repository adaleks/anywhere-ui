import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the breadcrumb.
 */
export interface AnyBreadcrumbPassThroughOptions extends PTOptions {
  /** Host element. */
  root?: PTSection;
  /** Breadcrumb list. */
  list?: PTSection;
  /** Item wrapper. */
  item?: PTSection;
  /** Item link. */
  link?: PTSection;
  /** Separator. */
  separator?: PTSection;
  /** Item icon. */
  icon?: PTSection;
  /** Item label. */
  label?: PTSection;
  /** Mobile: the button that opens the collapsed middle items. */
  overflow?: PTSection;
  /** Mobile: dimmed layer behind the sheet. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet with the collapsed items. */
  sheet?: PTSection;
  /** Mobile: drag handle of the sheet. */
  sheetHandle?: PTSection;
  /** Mobile: header with the sheet title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content area with the collapsed items. */
  sheetContent?: PTSection;
}
