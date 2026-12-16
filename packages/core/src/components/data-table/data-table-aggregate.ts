/**
 * Footer aggregates of `any-data-table`. Pure functions so the maths can be
 * unit tested without the component.
 */
import { compareFilterValues } from "./data-table-filter";

export type DataTableAggregateType = "count" | "sum" | "average" | "min" | "max";

/** A built-in aggregate or a function computing the footer value from the rows. */
export type DataTableAggregate =
  | DataTableAggregateType
  | ((rows: any[], field: string) => any);

export const AGGREGATE_LABELS: Record<DataTableAggregateType, string> = {
  count: "Count",
  sum: "Sum",
  average: "Average",
  min: "Min",
  max: "Max",
};

const isMissing = (value: any) =>
  value === null || value === undefined || (typeof value === "string" && value.trim() === "");

const toNumber = (value: any): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const number = Number(value.trim());
    return Number.isFinite(number) ? number : null;
  }
  return null;
};

/**
 * Computes an aggregate over the values of a column.
 * - `count`: number of non-empty values
 * - `sum` / `average`: numeric values only (`null` when there are none)
 * - `min` / `max`: numbers, dates or text, compared like the filters
 */
export const computeAggregate = (
  aggregate: DataTableAggregate,
  rows: any[],
  field: string,
  valueOf: (row: any) => any
): any => {
  if (typeof aggregate === "function") return aggregate(rows, field);
  const values = rows.map(valueOf).filter((value) => !isMissing(value));
  switch (aggregate) {
    case "count":
      return values.length;
    case "sum":
    case "average": {
      const numbers = values.map(toNumber).filter((value) => value !== null);
      if (!numbers.length) return null;
      const sum = numbers.reduce((total, value) => total + value, 0);
      return aggregate === "sum" ? sum : sum / numbers.length;
    }
    case "min":
    case "max": {
      if (!values.length) return null;
      const direction = aggregate === "min" ? -1 : 1;
      return values.reduce((best, value) =>
        compareFilterValues(value, best) * direction > 0 ? value : best
      );
    }
    default:
      return null;
  }
};

/** Formats an aggregate for the footer: numbers by locale, dates as dates. */
export const formatAggregate = (value: any, locale?: string): string => {
  if (value === null || value === undefined) return "–";
  if (typeof value === "number") {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  }
  if (value instanceof Date) return value.toLocaleDateString(locale);
  return String(value);
};
