import { describe, it, expect } from "vitest";
import {
  compareFilterValues,
  defaultMatchMode,
  isFilterActive,
  matchModesFor,
  matchesFilter,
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
});
