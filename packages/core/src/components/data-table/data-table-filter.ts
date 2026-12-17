/**
 * Column filter model and matching rules of `any-data-table`. Kept free of DOM
 * and component state so the operators can be unit tested on their own.
 */

export type DataTableFilterMatchMode =
  | "contains"
  | "equals"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "in"
  | "between"
  | "dateIs"
  | "dateIsNot"
  | "dateBefore"
  | "dateAfter";

/** How a column's filter value is edited and compared. */
export type DataTableFilterType = "text" | "numeric" | "date";

export interface DataTableFilterMeta {
  /**
   * The filter value: a string or number, an array of values for `in`, or a
   * `[from, to]` pair for `between` (either end may be empty for an open range).
   */
  value: any;
  /** The operator. Defaults to the column's `filterMatchMode`. */
  matchMode?: DataTableFilterMatchMode;
}

/** Filters by column field. */
export type DataTableFilters = Record<string, DataTableFilterMeta>;

export interface DataTableFilterOption {
  label: string;
  value: any;
}

export interface DataTableFilterEvent {
  /** All active filters after the change. */
  filters: DataTableFilters;
  /** The column whose filter changed; absent when every filter was cleared. */
  field?: string;
  /** Number of rows that match the filters (and the global filter). */
  filteredCount: number;
}

export const FILTER_MATCH_MODE_LABELS: Record<DataTableFilterMatchMode, string> = {
  contains: "Contains",
  equals: "Equals",
  startsWith: "Starts with",
  endsWith: "Ends with",
  gt: "Greater than",
  gte: "Greater than or equal to",
  lt: "Less than",
  lte: "Less than or equal to",
  in: "Is one of",
  between: "Between",
  dateIs: "Date is",
  dateIsNot: "Date is not",
  dateBefore: "Date is before",
  dateAfter: "Date is after",
};

/** Short operator symbols used in filter chips. */
const MATCH_MODE_SYMBOLS: Partial<Record<DataTableFilterMatchMode, string>> = {
  equals: "=",
  gt: ">",
  gte: "≥",
  lt: "<",
  lte: "≤",
  dateIs: "on",
  dateIsNot: "not on",
  dateBefore: "before",
  dateAfter: "after",
};

const TEXT_MODES: DataTableFilterMatchMode[] = ["contains", "startsWith", "endsWith", "equals"];
const NUMERIC_MODES: DataTableFilterMatchMode[] = ["equals", "gt", "gte", "lt", "lte", "between"];
const DATE_MODES: DataTableFilterMatchMode[] = ["dateIs", "dateIsNot", "dateBefore", "dateAfter", "between"];

interface FilterColumnLike {
  filterType?: DataTableFilterType;
  filterMatchMode?: DataTableFilterMatchMode;
  filterMatchModes?: DataTableFilterMatchMode[];
  filterOptions?: DataTableFilterOption[];
}

/** The operators offered for a column, in menu order. */
export const matchModesFor = (column: FilterColumnLike): DataTableFilterMatchMode[] => {
  if (column.filterMatchModes?.length) return column.filterMatchModes;
  const modes =
    column.filterType === "numeric"
      ? NUMERIC_MODES
      : column.filterType === "date"
        ? DATE_MODES
        : TEXT_MODES;
  return column.filterOptions?.length ? ["in", ...modes] : modes;
};

/** The operator a column starts with. */
export const defaultMatchMode = (column: FilterColumnLike): DataTableFilterMatchMode =>
  column.filterMatchMode ?? matchModesFor(column)[0];

const isBlank = (value: any) =>
  value === null || value === undefined || (typeof value === "string" && value.trim() === "");

/** Whether a filter value narrows anything at all. */
export const isFilterActive = (meta: DataTableFilterMeta | undefined): boolean => {
  if (!meta) return false;
  const { value, matchMode } = meta;
  if (matchMode === "in") return Array.isArray(value) && value.length > 0;
  if (matchMode === "between") {
    return Array.isArray(value) && (!isBlank(value[0]) || !isBlank(value[1]));
  }
  return !isBlank(value);
};

const toNumber = (value: any): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string" && value.trim() !== "") {
    const number = Number(value.trim());
    return Number.isFinite(number) ? number : null;
  }
  return null;
};

/**
 * A date as the timestamp of its local midnight, so date filters compare
 * calendar days. Accepts Date objects, timestamps and date strings; a
 * date-only ISO string (`2024-06-10`) is read as a local date, not UTC.
 */
export const toDay = (value: any): number | null => {
  if (value === null || value === undefined || value === "") return null;
  let date: Date;
  if (value instanceof Date) date = value;
  else if (typeof value === "number") date = new Date(value);
  else if (typeof value === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    date = match ? new Date(+match[1], +match[2] - 1, +match[3]) : new Date(value);
  } else return null;
  const time = date.getTime();
  if (!Number.isFinite(time)) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

const toText = (value: any) =>
  value === null || value === undefined ? "" : String(value).trim().toLocaleLowerCase();

/**
 * Orders two values: numerically when both are numbers (or numeric strings or
 * dates), otherwise as text with numeric collation.
 */
export const compareFilterValues = (left: any, right: any): number => {
  const a = toNumber(left);
  const b = toNumber(right);
  if (a !== null && b !== null) return a === b ? 0 : a < b ? -1 : 1;
  return toText(left).localeCompare(toText(right), undefined, { numeric: true });
};

const equalsValue = (cell: any, value: any) => {
  const a = toNumber(cell);
  const b = toNumber(value);
  if (a !== null && b !== null) return a === b;
  return toText(cell) === toText(value);
};

const matchesDate = (
  cell: any,
  value: any,
  matchMode: DataTableFilterMatchMode
): boolean => {
  const day = toDay(cell);
  if (matchMode === "between") {
    if (day === null) return false;
    const from = toDay(value[0]);
    const to = toDay(value[1]);
    return (from === null || day >= from) && (to === null || day <= to);
  }
  const target = toDay(value);
  if (target === null) return true;
  switch (matchMode) {
    case "dateIsNot":
      return day !== target;
    case "dateBefore":
      return day !== null && day < target;
    case "dateAfter":
      return day !== null && day > target;
    default:
      return day === target;
  }
};

const DATE_MATCH_MODES = new Set<DataTableFilterMatchMode>([
  "dateIs",
  "dateIsNot",
  "dateBefore",
  "dateAfter",
]);

/**
 * Whether a cell value passes one column filter. Inactive filters always pass.
 * Pass the column's `filterType` so `date` columns compare calendar days.
 */
export const matchesFilter = (
  cell: any,
  meta: DataTableFilterMeta | undefined,
  type?: DataTableFilterType
): boolean => {
  if (!isFilterActive(meta)) return true;
  const { value } = meta;
  const matchMode = meta.matchMode ?? "contains";
  if (DATE_MATCH_MODES.has(matchMode) || (type === "date" && matchMode === "between")) {
    return matchesDate(cell, value, matchMode);
  }
  const missing = cell === null || cell === undefined || cell === "";
  switch (matchMode) {
    case "contains":
      return toText(cell).includes(toText(value));
    case "startsWith":
      return toText(cell).startsWith(toText(value));
    case "endsWith":
      return toText(cell).endsWith(toText(value));
    case "equals":
      return !missing && equalsValue(cell, value);
    case "gt":
      return !missing && compareFilterValues(cell, value) > 0;
    case "gte":
      return !missing && compareFilterValues(cell, value) >= 0;
    case "lt":
      return !missing && compareFilterValues(cell, value) < 0;
    case "lte":
      return !missing && compareFilterValues(cell, value) <= 0;
    case "in":
      return !missing && value.some((option: any) => equalsValue(cell, option));
    case "between": {
      if (missing) return false;
      const [from, to] = value;
      if (!isBlank(from) && compareFilterValues(cell, from) < 0) return false;
      if (!isBlank(to) && compareFilterValues(cell, to) > 0) return false;
      return true;
    }
    default:
      return true;
  }
};

const formatDay = (value: any, locale?: string): string => {
  const day = toDay(value);
  if (day === null) return "";
  return new Date(day).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
};

/**
 * A short readable description of a filter, used by the filter chips:
 * `contains "ada"`, `≥ 1900`, `1900 – 1950`, `Engineer, Admiral`.
 */
export const describeFilter = (
  meta: DataTableFilterMeta,
  column: FilterColumnLike = {},
  locale?: string
): string => {
  const date = column.filterType === "date";
  const show = (value: any) =>
    date
      ? formatDay(value, locale)
      : typeof value === "number"
        ? value.toLocaleString(locale)
        : String(value);
  const matchMode = meta.matchMode ?? "contains";
  if (matchMode === "in") {
    const values: any[] = Array.isArray(meta.value) ? meta.value : [];
    const labels = values.map(
      (value) => column.filterOptions?.find((option) => option.value === value)?.label ?? String(value)
    );
    return labels.length > 2 ? `${labels.length} selected` : labels.join(", ");
  }
  if (matchMode === "between") {
    const [from, to] = Array.isArray(meta.value) ? meta.value : [null, null];
    // An open range reads as a bound.
    if (isBlank(to)) return date ? `from ${show(from)}` : `≥ ${show(from)}`;
    if (isBlank(from)) return date ? `until ${show(to)}` : `≤ ${show(to)}`;
    return `${show(from)} – ${show(to)}`;
  }
  const symbol = MATCH_MODE_SYMBOLS[matchMode];
  if (symbol) return `${symbol} ${show(meta.value)}`;
  const label = FILTER_MATCH_MODE_LABELS[matchMode]?.toLowerCase() ?? matchMode;
  return `${label} "${meta.value}"`;
};
