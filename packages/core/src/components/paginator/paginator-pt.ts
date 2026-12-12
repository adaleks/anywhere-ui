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
  /** The rows-per-page select. */
  rowsPerPageDropdown?: PTSection;
  /** The current-page report. */
  report?: PTSection;
}
