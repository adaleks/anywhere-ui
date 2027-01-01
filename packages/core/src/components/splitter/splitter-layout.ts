import type { AnySplitterPassThroughOptions } from "./splitter-pt";

/** Panels next to each other, or one below the other. */
export type SplitterLayout = "horizontal" | "vertical";

/** What a side-by-side splitter does in mobile mode. */
export type SplitterMobileLayout = "stack" | "split";

/** Detail of `aOnResizeStart` and `aOnResizeEnd`. */
export interface SplitterResizeEvent {
  /** Index of the gutter: gutter 0 is between the first and the second panel. */
  index: number;
  /** The size of every panel in percent; together they are 100. */
  sizes: number[];
  /** The pointer or keyboard event behind the resize, `null` when the splitter ended it itself. */
  originalEvent: Event | null;
}

/** Where a panel stands in its splitter. The splitter hands it to every panel. */
export interface SplitterPlacement {
  /** Size of the panel in percent. */
  size: number;
  /** The smallest size the gutter after the panel can give it. */
  min: number;
  /** The largest size the gutter after the panel can give it. */
  max: number;
  /** The last panel has no gutter. */
  last: boolean;
  /** Layout of the splitter. */
  layout: SplitterLayout;
  /** The panels are below each other at their own height, without gutters. */
  stacked: boolean;
  /** Thickness of the gutters in pixels. */
  thickness: number;
  /** The gutters cannot be moved. */
  disabled: boolean;
  /** The gutter after the panel is being dragged. */
  active: boolean;
  /** The splitter's `pt`, for a panel without its own. */
  pt: AnySplitterPassThroughOptions | null;
  /** The splitter's `unstyled`, for a panel without its own. */
  unstyled: boolean | undefined;
  /** Tells the splitter that the panel's `size` or `minSize` changed. */
  changed?: () => void;
}

/** The start size and the minimum of a panel. */
export interface SplitterPanelSpec {
  size: number | null;
  minSize: number;
}

/** The splitter's part of a placement, the same for every panel. */
export type SplitterOptions = Pick<
  SplitterPlacement,
  "layout" | "stacked" | "thickness" | "disabled" | "pt" | "unstyled" | "changed"
>;

export const DEFAULT_GUTTER_SIZE = 4;

const round = (value: number): number => Math.round(value * 100) / 100;

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

/** A property, or its attribute while the element is not upgraded yet (and on the server). */
const read = (element: Element | null, property: string, attribute: string): unknown =>
  element ? ((element as any)[property] ?? element.getAttribute(attribute)) : null;

const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
};

const isOn = (value: unknown): boolean => value === true || value === "" || value === "true";

export const toLayout = (value: unknown): SplitterLayout => (value === "vertical" ? "vertical" : "horizontal");

export const toThickness = (value: unknown): number => toNumber(value) ?? DEFAULT_GUTTER_SIZE;

/** The splitter's own panels, not those of a splitter nested in one of them. */
export const panelsOf = (splitter: Element): HTMLElement[] =>
  Array.from(splitter.children).filter(
    (child) => child.tagName.toLowerCase() === "any-splitter-panel",
  ) as HTMLElement[];

export const specsOf = (panels: Element[]): SplitterPanelSpec[] =>
  panels.map((panel) => ({
    size: toNumber(read(panel, "size", "size")),
    minSize: Math.min(100, toNumber(read(panel, "minSize", "min-size")) ?? 0),
  }));

/**
 * The panel sizes in percent, together 100: panels without a size share what
 * the others leave, sizes that do not add up to 100 keep their proportions,
 * and a panel below its minimum takes the difference from the others (unless
 * the minimums need more than 100).
 */
export const resolveSizes = (specs: SplitterPanelSpec[]): number[] => {
  const count = specs.length;
  if (!count) return [];
  const given = sum(specs.map((spec) => spec.size ?? 0));
  const missing = specs.filter((spec) => spec.size === null).length;
  const share = given < 100 && missing ? (100 - given) / missing : 100 / count;
  const wanted = specs.map((spec) => spec.size ?? share);
  const total = sum(wanted);
  let sizes = wanted.map((size) => (total > 0 ? (size / total) * 100 : 100 / count));

  if (sum(specs.map((spec) => spec.minSize)) <= 100) {
    const atMinimum = new Set<number>();
    const isShort = (size: number, index: number) => !atMinimum.has(index) && size < specs[index].minSize;
    // each round fixes one panel at its minimum, so there are at most as many rounds as panels
    for (let short = sizes.findIndex(isShort); short >= 0; short = sizes.findIndex(isShort)) {
      atMinimum.add(short);
      const free = 100 - sum(Array.from(atMinimum, (index) => specs[index].minSize));
      const rest = sum(sizes.filter((_, index) => !atMinimum.has(index)));
      sizes = sizes.map((size, index) => {
        if (atMinimum.has(index)) return specs[index].minSize;
        return rest > 0 ? (size / rest) * free : free / (count - atMinimum.size);
      });
    }
  }

  // two decimals; the largest panel takes what the rounding left over
  const rounded = sizes.map(round);
  const largest = rounded.indexOf(Math.max(...rounded));
  rounded[largest] = round(rounded[largest] + 100 - sum(rounded));
  return rounded;
};

/**
 * How far the gutter after panel `index` can move, as sizes of that panel:
 * from its own minimum to what the next panel's minimum leaves. A panel that is
 * already below its minimum never jumps, it can only grow.
 */
export const gutterRange = (
  specs: SplitterPanelSpec[],
  sizes: number[],
  index: number,
): { min: number; max: number } => {
  const size = sizes[index] ?? 100;
  if (index < 0 || index >= sizes.length - 1) return { min: size, max: size };
  const pair = size + sizes[index + 1];
  return {
    min: round(Math.min(size, specs[index].minSize)),
    max: round(Math.max(size, pair - specs[index + 1].minSize)),
  };
};

/** The sizes with panel `index` at `size`, kept in range; the next panel takes the difference. */
export const moveGutter = (specs: SplitterPanelSpec[], sizes: number[], index: number, size: number): number[] => {
  const { min, max } = gutterRange(specs, sizes, index);
  const next = round(Math.min(max, Math.max(min, size)));
  const moved = [...sizes];
  moved[index] = next;
  moved[index + 1] = round(sizes[index] + sizes[index + 1] - next);
  return moved;
};

export const placementAt = (
  specs: SplitterPanelSpec[],
  sizes: number[],
  index: number,
  options: SplitterOptions,
): SplitterPlacement => ({
  ...options,
  ...gutterRange(specs, sizes, index),
  size: sizes[index] ?? 100,
  last: index >= sizes.length - 1,
  active: false,
});

/**
 * The placement of a panel before its splitter hands it one: on the server, and
 * in the browser until the splitter element is defined.
 */
export const startPlacement = (panel: HTMLElement): SplitterPlacement => {
  const parent = panel.parentElement;
  const splitter = parent?.tagName.toLowerCase() === "any-splitter" ? parent : null;
  const panels = splitter ? panelsOf(splitter) : [panel];
  const specs = specsOf(panels);
  const unstyled = read(splitter, "unstyled", "unstyled");
  return placementAt(specs, resolveSizes(specs), panels.indexOf(panel), {
    layout: toLayout(read(splitter, "layout", "layout")),
    stacked: false,
    thickness: toThickness(read(splitter, "gutterSize", "gutter-size")),
    disabled: isOn(read(splitter, "disabled", "disabled")),
    pt: (splitter as any)?.pt ?? null,
    unstyled: unstyled === null || unstyled === undefined ? undefined : isOn(unstyled),
  });
};
