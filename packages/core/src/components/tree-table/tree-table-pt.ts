import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyTreeTablePassThroughOptions extends PTOptions {
  /** The host element. */
  root?: PTSection;
  /** The scroll container around the table. */
  container?: PTSection;
  /** The `<table role="treegrid">`. */
  table?: PTSection;
  /** The table head (column headers and the filter row). */
  header?: PTSection;
  /** A column header cell. */
  headerCell?: PTSection;
  /** The button of a sortable column header. */
  sortButton?: PTSection;
  /** The sort arrows of a sortable column header. */
  sortIcon?: PTSection;
  /** A filter input of the filter row. */
  filter?: PTSection;
  /** The table body. */
  body?: PTSection;
  /** A row (one node). */
  row?: PTSection;
  /** A body cell. */
  cell?: PTSection;
  /** The expand/collapse button of a parent row. */
  rowToggler?: PTSection;
  /** The checkbox of a row (`selectionMode="checkbox"`). */
  rowCheckbox?: PTSection;
  /** The row shown when there are no rows to show. */
  empty?: PTSection;
  /** The loading mask over the table (`loading`). */
  loading?: PTSection;
}
