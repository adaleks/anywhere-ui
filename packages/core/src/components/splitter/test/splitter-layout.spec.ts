import { describe, it, expect } from "@stencil/vitest";
import { gutterRange, moveGutter, resolveSizes } from "../splitter-layout";

const specs = (...panels: [number | null, number?][]) => panels.map(([size, minSize = 0]) => ({ size, minSize }));
const total = (sizes: number[]) => Math.round(sizes.reduce((sum, size) => sum + size, 0) * 100) / 100;

describe("splitter sizes", () => {
  it("panels without a size share what the others leave", () => {
    expect(resolveSizes([])).toEqual([]);
    expect(resolveSizes(specs([null]))).toEqual([100]);
    expect(resolveSizes(specs([null], [null]))).toEqual([50, 50]);
    expect(resolveSizes(specs([30], [null]))).toEqual([30, 70]);
    expect(resolveSizes(specs([20], [null], [null]))).toEqual([20, 40, 40]);
  });

  it("sizes always add up to 100, in their proportions", () => {
    expect(resolveSizes(specs([1], [1]))).toEqual([50, 50]);
    expect(resolveSizes(specs([100], [300]))).toEqual([25, 75]);
    expect(resolveSizes(specs([0], [0]))).toEqual([50, 50]);
    expect(total(resolveSizes(specs([null], [null], [null])))).toBe(100);
    expect(total(resolveSizes(specs([33.333], [null], [12.345], [7])))).toBe(100);
    // a panel without a size is still visible when the others claim everything
    expect(Math.min(...resolveSizes(specs([60], [60], [null])))).toBeGreaterThan(0);
  });

  it("a panel below its minimum takes the difference from the others", () => {
    expect(resolveSizes(specs([5, 20], [95]))).toEqual([20, 80]);
    expect(resolveSizes(specs([10, 30], [60], [30]))).toEqual([30, 46.67, 23.33]);
    // raising one panel can push another below its own minimum
    expect(resolveSizes(specs([10, 50], [45], [45, 40]))).toEqual([50, 10, 40]);
    expect(resolveSizes(specs([0, 50], [0], [100, 50]))).toEqual([50, 0, 50]);
    // minimums that cannot all hold are ignored instead of looping
    expect(resolveSizes(specs([50, 80], [50, 80]))).toEqual([50, 50]);
  });

  it("a gutter moves its two panels only and stops at their minimums", () => {
    const three = specs([30, 10], [40, 20], [30]);
    const sizes = [30, 40, 30];
    expect(gutterRange(three, sizes, 0)).toEqual({ min: 10, max: 50 });
    expect(gutterRange(three, sizes, 1)).toEqual({ min: 20, max: 70 });
    expect(gutterRange(three, sizes, 2)).toEqual({ min: 30, max: 30 });
    expect(moveGutter(three, sizes, 0, 45)).toEqual([45, 25, 30]);
    expect(moveGutter(three, sizes, 0, 99)).toEqual([50, 20, 30]);
    expect(moveGutter(three, sizes, 1, -5)).toEqual([30, 20, 50]);
    expect(moveGutter(three, [33.33, 33.33, 33.34], 1, 40.005)).toEqual([33.33, 40.01, 26.66]);
  });

  it("a panel already below its minimum can only grow", () => {
    const tight = specs([50, 80], [50, 80]);
    expect(gutterRange(tight, [50, 50], 0)).toEqual({ min: 50, max: 50 });
    expect(moveGutter(tight, [50, 50], 0, 70)).toEqual([50, 50]);
  });
});
