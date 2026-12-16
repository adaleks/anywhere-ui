import { describe, it, expect } from "vitest";
import { computeAggregate, formatAggregate } from "../data-table-aggregate";

const rows = [
  { name: "Ada", qty: 3, price: "2.5", joined: new Date("2020-05-01") },
  { name: "Grace", qty: 5, price: 4, joined: new Date("2018-01-10") },
  { name: "Linus", qty: null, price: "n/a", joined: null },
];
const of = (field: string) => (row: any) => row[field];

describe("data table aggregates", () => {
  it("counts non-empty values", () => {
    expect(computeAggregate("count", rows, "name", of("name"))).toBe(3);
    expect(computeAggregate("count", rows, "qty", of("qty"))).toBe(2);
  });

  it("sums and averages numeric values only", () => {
    expect(computeAggregate("sum", rows, "qty", of("qty"))).toBe(8);
    expect(computeAggregate("average", rows, "qty", of("qty"))).toBe(4);
    expect(computeAggregate("sum", rows, "price", of("price"))).toBe(6.5);
    expect(computeAggregate("sum", [], "qty", of("qty"))).toBeNull();
  });

  it("finds min and max of numbers, dates and text", () => {
    expect(computeAggregate("min", rows, "qty", of("qty"))).toBe(3);
    expect(computeAggregate("max", rows, "qty", of("qty"))).toBe(5);
    expect(computeAggregate("min", rows, "joined", of("joined"))).toEqual(new Date("2018-01-10"));
    expect(computeAggregate("max", rows, "name", of("name"))).toBe("Linus");
    expect(computeAggregate("max", [], "name", of("name"))).toBeNull();
  });

  it("runs custom aggregate functions", () => {
    const distinct = (list: any[], field: string) => new Set(list.map((row) => row[field])).size;
    expect(computeAggregate(distinct, rows, "name", of("name"))).toBe(3);
  });

  it("formats numbers by locale and empty values as a dash", () => {
    expect(formatAggregate(1234.567, "en-US")).toBe("1,234.57");
    expect(formatAggregate(null)).toBe("–");
    expect(formatAggregate("Ada")).toBe("Ada");
  });
});
