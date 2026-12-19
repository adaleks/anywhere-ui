import { describe, expect, it } from "vitest";
import { isEmpty, isEqual } from "../lang";

// The expectations follow lodash `isEqual` / `isEmpty`, which these helpers replace.

describe("isEqual", () => {
  it("compares primitives with SameValueZero", () => {
    expect(isEqual(1, 1)).toBe(true);
    expect(isEqual("a", "a")).toBe(true);
    expect(isEqual(NaN, NaN)).toBe(true);
    expect(isEqual(0, -0)).toBe(true);
    expect(isEqual(1, "1")).toBe(false);
    expect(isEqual(null, undefined)).toBe(false);
    expect(isEqual(null, null)).toBe(true);
    expect(isEqual(true, false)).toBe(false);
  });

  it("compares arrays and plain objects deeply", () => {
    expect(isEqual([1, { a: [2, 3] }], [1, { a: [2, 3] }])).toBe(true);
    expect(isEqual([1, 2], [2, 1])).toBe(false);
    expect(isEqual([1, 2], [1, 2, 3])).toBe(false);
    expect(isEqual({ code: "NY", name: "New York" }, { name: "New York", code: "NY" })).toBe(true);
    expect(isEqual({ code: "NY" }, { code: "RM" })).toBe(false);
    expect(isEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
    expect(isEqual({ a: undefined }, { b: undefined })).toBe(false);
    expect(isEqual([], {})).toBe(false);
  });

  it("compares dates, regular expressions, boxed primitives, maps and sets", () => {
    expect(isEqual(new Date(2026, 0, 1), new Date(2026, 0, 1))).toBe(true);
    expect(isEqual(new Date(2026, 0, 1), new Date(2026, 0, 2))).toBe(false);
    expect(isEqual(new Date(NaN), new Date(NaN))).toBe(true);
    expect(isEqual(/a+/gi, /a+/gi)).toBe(true);
    expect(isEqual(/a+/g, /a+/i)).toBe(false);
    expect(isEqual(new Number(1), new Number(1))).toBe(true);
    expect(isEqual(new String("a"), new String("b"))).toBe(false);
    expect(isEqual("a", new String("a"))).toBe(true);
    expect(isEqual(new Number(1), 1)).toBe(true);
    expect(isEqual(new Date(0), 0)).toBe(false);
    expect(isEqual(new Map([["a", { x: 1 }]]), new Map([["a", { x: 1 }]]))).toBe(true);
    expect(isEqual(new Map([["a", 1]]), new Map([["a", 2]]))).toBe(false);
    expect(isEqual(new Set([1, 2]), new Set([2, 1]))).toBe(true);
    expect(isEqual(new Set([1]), new Set([2]))).toBe(false);
  });

  it("treats instances of different constructors as different", () => {
    class Point {
      constructor(public x: number) {}
    }
    expect(isEqual(new Point(1), new Point(1))).toBe(true);
    expect(isEqual(new Point(1), { x: 1 })).toBe(false);
    const bare = Object.assign(Object.create(null), { x: 1 });
    expect(isEqual(bare, { x: 1 })).toBe(true);
  });

  it("handles cycles", () => {
    const a: any = { name: "a" };
    a.self = a;
    const b: any = { name: "a" };
    b.self = b;
    expect(isEqual(a, b)).toBe(true);
    b.name = "b";
    expect(isEqual(a, b)).toBe(false);
  });
});

describe("isEmpty", () => {
  it("treats nullish values, primitives and functions as empty", () => {
    expect(isEmpty(null)).toBe(true);
    expect(isEmpty(undefined)).toBe(true);
    expect(isEmpty(0)).toBe(true);
    expect(isEmpty(5)).toBe(true);
    expect(isEmpty(true)).toBe(true);
    expect(isEmpty(() => 1)).toBe(true);
  });

  it("uses the length of strings and array-likes", () => {
    expect(isEmpty("")).toBe(true);
    expect(isEmpty("a")).toBe(false);
    expect(isEmpty([])).toBe(true);
    expect(isEmpty([0])).toBe(false);
    expect(isEmpty(new Uint8Array(0))).toBe(true);
    // a plain object with a length is not array-like for lodash: it has an own key
    expect(isEmpty({ length: 0 })).toBe(false);
    expect(isEmpty(new Uint8Array(2))).toBe(false);
  });

  it("uses the size of maps and sets and the own keys of objects", () => {
    expect(isEmpty(new Map())).toBe(true);
    expect(isEmpty(new Set([1]))).toBe(false);
    expect(isEmpty({})).toBe(true);
    expect(isEmpty({ a: undefined })).toBe(false);
    expect(isEmpty(Object.create({ inherited: 1 }))).toBe(true);
    expect(isEmpty(new Date())).toBe(true);
  });

  it("sees a DOM event as non-empty (its own isTrusted key)", () => {
    expect(isEmpty(new MouseEvent("click"))).toBe(false);
  });
});
