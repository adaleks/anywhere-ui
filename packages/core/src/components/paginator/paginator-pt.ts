import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the paginator.
 */
export interface AnyPaginatorPassThroughOptions extends PTOptions {
  /** The paginator host. */
  root?: PTSection;
  /** The paginator content container. */
  container?: PTSection;
  /** The first-page button. */
  first?: PTSection;
  /** The previous-page button. */
  previous?: PTSection;
  /** The page-number list. */
  pages?: PTSection;
  /** A page-number button. */
  page?: PTSection;
  /** The active page-number button. */
  current?: PTSection;
  /** The next-page button. */
  next?: PTSection;
  /** The last-page button. */
  last?: PTSection;
  /** The rows-per-page container. */
  rowsPerPage?: PTSection;
  /** The rows-per-page select; in mobile mode the button that opens its sheet. */
  rowsPerPageDropdown?: PTSection;
  /** The current-page report. */
  report?: PTSection;
  /** Mobile: the "Page X of Y" status between the previous and next buttons. */
  pageStatus?: PTSection;
  /** Mobile: dimmed layer behind the rows-per-page sheet. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet with the rows-per-page choices. */
  sheet?: PTSection;
  /** Mobile: drag handle of the sheet. */
  sheetHandle?: PTSection;
  /** Mobile: header with the sheet title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content area with the choices. */
  sheetContent?: PTSection;
}
