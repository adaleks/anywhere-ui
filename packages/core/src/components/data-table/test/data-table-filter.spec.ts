import { describe, it, expect } from "vitest";
import {
  compareFilterValues,
  defaultMatchMode,
  describeFilter,
  isFilterActive,
  matchModesFor,
  matchesFilter,
  toDay,
} from "../data-table-filter";

describe("data table filter operators", () => {
  it("matches text operators case-insensitively", () => {
    expect(matchesFilter("Ada Lovelace", { value: "LOVE", matchMode: "contains" })).toBe(true);
    expect(matchesFilter("Ada Lovelace", { value: "ada", matchMode: "startsWith" })).toBe(true);
    expect(matchesFilter("Ada Lovelace", { value: "lace", matchMode: "endsWith" })).toBe(true);
    expect(matchesFilter("Ada Lovelace", { value: "ada", matchMode: "endsWith" })).toBe(false);
    expect(matchesFilter("Engineer", { value: "engineer", matchMode: "equals" })).toBe(true);
    expect(matchesFilter("Engineers", { value: "engineer", matchMode: "equals" })).toBe(false);
  });

  it("compares numbers numerically, also from numeric strings", () => {
    expect(matchesFilter(9, { value: 10, matchMode: "lt" })).toBe(true);
    expect(matchesFilter("9", { value: "10", matchMode: "lt" })).toBe(true);
    expect(matchesFilter(10, { value: 10, matchMode: "lte" })).toBe(true);
    expect(matchesFilter(10, { value: 10, matchMode: "gt" })).toBe(false);
    expect(matchesFilter(10, { value: 10, matchMode: "gte" })).toBe(true);
    expect(matchesFilter(42, { value: "42", matchMode: "equals" })).toBe(true);
    expect(compareFilterValues("item 2", "item 10")).toBeLessThan(0);
  });

  it("compares dates by time", () => {
    const meta = { value: new Date("2026-01-01"), matchMode: "gt" as const };
    expect(matchesFilter(new Date("2026-06-01"), meta)).toBe(true);
    expect(matchesFilter(new Date("2025-06-01"), meta)).toBe(false);
  });

  it("supports in and open or closed between ranges", () => {
    expect(matchesFilter("Admiral", { value: ["Engineer", "Admiral"], matchMode: "in" })).toBe(true);
    expect(matchesFilter("Scientist", { value: ["Engineer"], matchMode: "in" })).toBe(false);
    expect(matchesFilter(5, { value: [1, 5], matchMode: "between" })).toBe(true);
    expect(matchesFilter(6, { value: [1, 5], matchMode: "between" })).toBe(false);
    expect(matchesFilter(100, { value: [50, null], matchMode: "between" })).toBe(true);
    expect(matchesFilter(10, { value: ["", 5], matchMode: "between" })).toBe(false);
  });

  it("lets everything through when the filter is empty and drops missing cells otherwise", () => {
    expect(isFilterActive({ value: "  ", matchMode: "contains" })).toBe(false);
    expect(isFilterActive({ value: [], matchMode: "in" })).toBe(false);
    expect(isFilterActive({ value: [null, ""], matchMode: "between" })).toBe(false);
    expect(isFilterActive({ value: 0, matchMode: "equals" })).toBe(true);
    expect(matchesFilter(null, { value: "", matchMode: "equals" })).toBe(true);
    expect(matchesFilter(null, { value: 3, matchMode: "gt" })).toBe(false);
    expect(matchesFilter(undefined, { value: ["a"], matchMode: "in" })).toBe(false);
  });

  it("offers operators by column type", () => {
    expect(matchModesFor({})).toEqual(["contains", "startsWith", "endsWith", "equals"]);
    expect(matchModesFor({ filterType: "numeric" })[0]).toBe("equals");
    expect(matchModesFor({ filterOptions: [{ label: "A", value: "a" }] })[0]).toBe("in");
    expect(matchModesFor({ filterMatchModes: ["between"] })).toEqual(["between"]);
    expect(defaultMatchMode({ filterType: "numeric", filterMatchMode: "gte" })).toBe("gte");
    expect(defaultMatchMode({ filterType: "numeric" })).toBe("equals");
  });

  it("compares date columns by calendar day", () => {
    const day = new Date(2024, 5, 10, 18, 30);
    expect(toDay("2024-06-10")).toBe(new Date(2024, 5, 10).getTime());
    expect(toDay("nope")).toBeNull();
    expect(matchesFilter(day, { value: new Date(2024, 5, 10), matchMode: "dateIs" }, "date")).toBe(true);
    expect(matchesFilter("2024-06-10", { value: day, matchMode: "dateIs" }, "date")).toBe(true);
    expect(matchesFilter(day, { value: new Date(2024, 5, 10), matchMode: "dateIsNot" }, "date")).toBe(false);
    expect(matchesFilter(day, { value: new Date(2024, 5, 11), matchMode: "dateBefore" }, "date")).toBe(true);
    expect(matchesFilter(day, { value: new Date(2024, 5, 10), matchMode: "dateAfter" }, "date")).toBe(false);
    // between includes both days, and either end can be open.
    const range = { value: [new Date(2024, 5, 10), new Date(2024, 5, 12)], matchMode: "between" as const };
    expect(matchesFilter(day, range, "date")).toBe(true);
    expect(matchesFilter(new Date(2024, 5, 12, 23, 59), range, "date")).toBe(true);
    expect(matchesFilter(new Date(2024, 5, 13), range, "date")).toBe(false);
    expect(matchesFilter(new Date(2030, 0, 1), { value: [new Date(2024, 5, 10), null], matchMode: "between" }, "date")).toBe(true);
    expect(matchesFilter(null, { value: new Date(2024, 5, 10), matchMode: "dateBefore" }, "date")).toBe(false);
    expect(matchModesFor({ filterType: "date" })).toEqual(["dateIs", "dateIsNot", "dateBefore", "dateAfter", "between"]);
  });

  it("describes filters for the chips", () => {
    expect(describeFilter({ value: "ada", matchMode: "contains" })).toBe("contains \"ada\"");
    expect(describeFilter({ value: 1900, matchMode: "gte" })).toBe("≥ " + (1900).toLocaleString());
    expect(describeFilter({ value: [1900, 1950], matchMode: "between" })).toBe(
      (1900).toLocaleString() + " – " + (1950).toLocaleString()
    );
    expect(describeFilter({ value: [70, null], matchMode: "between" })).toBe("≥ 70");
    expect(describeFilter({ value: [null, 70], matchMode: "between" })).toBe("≤ 70");
    expect(
      describeFilter(
        { value: ["a", "b"], matchMode: "in" },
        { filterOptions: [{ label: "Alpha", value: "a" }, { label: "Beta", value: "b" }] }
      )
    ).toBe("Alpha, Beta");
    expect(describeFilter({ value: ["a", "b", "c"], matchMode: "in" })).toBe("3 selected");
    expect(describeFilter({ value: [new Date(2024, 0, 2), null], matchMode: "between" }, { filterType: "date" }, "en-US")).toBe("from Jan 2, 2024");
    expect(describeFilter({ value: new Date(2024, 0, 2), matchMode: "dateBefore" }, { filterType: "date" }, "en-US")).toBe("before Jan 2, 2024");
  });
});
