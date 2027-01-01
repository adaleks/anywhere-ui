import { Build, Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import {
  DEFAULT_GUTTER_SIZE,
  SplitterLayout,
  SplitterMobileLayout,
  SplitterOptions,
  SplitterPanelSpec,
  SplitterResizeEvent,
  gutterRange,
  moveGutter,
  panelsOf,
  placementAt,
  resolveSizes,
  specsOf,
  toLayout,
  toThickness,
} from "./splitter-layout";
import type { AnySplitterPassThroughOptions } from "./splitter-pt";

/** In mobile mode a gutter is at least this thick, so a finger can see what it grabs. */
const MOBILE_GUTTER_SIZE = 12;

/** A gutter on the move. */
interface GutterDrag {
  index: number;
  gutter: HTMLElement;
  pointerId: number;
  /** Pointer position along the splitter when the drag started. */
  origin: number;
  /** The sizes when the drag started: every move is measured from them. */
  sizes: number[];
  /** Pixels the panels share, without the gutters. */
  available: number;
  /** -1 in a right-to-left row, where moving right makes the panel before the gutter smaller. */
  direction: 1 | -1;
}

/**
 * Splitter divides its space between `any-splitter-panel` children, side by
 * side or (`layout="vertical"`) one below the other, with a gutter between
 * every two that resizes them. A gutter moves only its two neighbors and
 * stops at their `minSize`.
 *
 * Every gutter is a focusable `role="separator"` with the size of the panel
 * before it as its value: the arrow keys move it by `step` percent, Home and
 * End to its limits. With `stateKey` the sizes are kept in `localStorage` or
 * `sessionStorage` and restored on the next visit. A vertical splitter needs
 * room to divide: it is 16rem high unless the element gets a height. A splitter
 * inside a panel fills it, without a border of its own.
 *
 * In mobile mode (`deviceMode`) panels that are side by side are stacked below
 * each other at their own height (`mobileLayout="stack"`), or stay side by
 * side with `mobileLayout="split"`; the gutters are thicker and reach the touch
 * target.
 *
 * @slot - `any-splitter-panel` elements.
 * @part root - The element around the panels.
 */
@Component({ tag: "any-splitter", styleUrl: "splitter.scss", shadow: true })
export class AnySplitter {
  @Element() element: HTMLElement;

  /** Panels side by side (`horizontal`) or one below the other (`vertical`). */
  @Prop() layout: SplitterLayout = "horizontal";

  /** Thickness of the gutters in pixels. In mobile mode they are at least 12 pixels thick. */
  @Prop() gutterSize: number = DEFAULT_GUTTER_SIZE;

  /** How many percent an arrow key moves a gutter. */
  @Prop() step: number = 5;

  /** Fixes the sizes: the gutters cannot be dragged or focused. */
  @Prop() disabled: boolean = false;

  /**
   * Saves the sizes under this key in `stateStorage` after every resize and
   * restores them on load. Saved sizes win over the panels' `size` until
   * `resetSizes()` forgets them.
   */
  @Prop() stateKey: string = null;

  /** Where `stateKey` keeps the sizes: `localStorage` or `sessionStorage`. */
  @Prop() stateStorage: "local" | "session" = "local";

  /**
   * What panels that are side by side do in mobile mode: `stack` puts them
   * below each other at their own height, without gutters, `split` keeps them
   * side by side. A vertical splitter keeps its gutters either way.
   */
  @Prop() mobileLayout: SplitterMobileLayout = "stack";

  /** Inline style of the splitter. */
  @Prop() anyStyle: any = null;

  /** Style class of the splitter. */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the splitter sections. The panel sections
   * (`panel`, `gutter`, `gutterHandle`) apply to every panel without its own
   * `pt`.
   */
  @Prop() pt?: AnySplitterPassThroughOptions = null;

  /**
   * Removes the default styles of the splitter and its panels. Falls back to
   * the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` stacks panels that are side by side (see
   * `mobileLayout`) and gives the gutters a touch target, `desktop` is the
   * regular splitter and `auto` follows the viewport and touch input. Inherits
   * the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when a gutter starts to move, by a pointer or a key, with the sizes before the move. */
  @Event() aOnResizeStart: EventEmitter<SplitterResizeEvent>;

  /** Emitted when a gutter stops, with the new sizes. */
  @Event() aOnResizeEnd: EventEmitter<SplitterResizeEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** Current size of every panel in percent. */
  @State() private sizes: number[] = [];

  /** Index of the gutter being dragged, `-1` without one. */
  @State() private draggedGutter = -1;

  private panels: HTMLElement[] = [];

  private specs: SplitterPanelSpec[] = [];

  private drag: GutterDrag | null = null;

  private rootElement: HTMLElement = null;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.endDrag(null);
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.readPanels();
  }

  /** Whatever makes the splitter render can change the panels too. */
  componentWillRender() {
    this.placePanels();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** A gutter that is disabled, turned or taken away under the pointer stops where it is. */
  @Watch("disabled")
  @Watch("layout")
  @Watch("mobileLayout")
  @Watch("resolvedDeviceMode")
  dragInterrupted() {
    this.endDrag(null);
  }

  @Watch("stateKey")
  stateKeyChanged() {
    this.endDrag(null);
    this.sizes = this.savedSizes() ?? this.sizes;
  }

  /** Puts the panels back to their start sizes and forgets the sizes saved under `stateKey`. */
  @Method()
  async resetSizes(): Promise<void> {
    this.endDrag(null);
    if (this.stateKey) {
      try {
        this.storage?.removeItem(this.stateKey);
      } catch {
        // storage unavailable: nothing was saved either
      }
    }
    this.sizes = resolveSizes(this.specs);
  }

  private get isStacked(): boolean {
    return this.resolvedDeviceMode === "mobile" && this.mobileLayout !== "split" && toLayout(this.layout) === "horizontal";
  }

  private get storage(): Storage | null {
    try {
      if (typeof window === "undefined") return null;
      return this.stateStorage === "session" ? window.sessionStorage : window.localStorage;
    } catch {
      return null;
    }
  }

  /** The saved sizes, when there is one for every panel; the minimums still hold. */
  private savedSizes(): number[] | null {
    if (!Build.isBrowser || !this.stateKey || !this.specs.length) return null;
    try {
      const saved = JSON.parse(this.storage?.getItem(this.stateKey) ?? "null");
      if (!Array.isArray(saved) || saved.length !== this.specs.length) return null;
      if (!saved.every((size) => typeof size === "number" && Number.isFinite(size) && size >= 0)) return null;
      return resolveSizes(this.specs.map((spec, index) => ({ ...spec, size: saved[index] })));
    } catch {
      return null;
    }
  }

  private saveSizes() {
    if (!this.stateKey) return;
    try {
      this.storage?.setItem(this.stateKey, JSON.stringify(this.sizes));
    } catch {
      // quota exceeded or storage unavailable: the splitter keeps working
    }
  }

  /** Reads the panels; the sizes start over only when a panel came, went or changed its size. */
  private readPanels = () => {
    const panels = panelsOf(this.element);
    const specs = specsOf(panels);
    const changed = JSON.stringify(specs) !== JSON.stringify(this.specs);
    if (changed) this.endDrag(null);
    this.panels = panels;
    this.specs = specs;
    if (changed) this.sizes = this.savedSizes() ?? resolveSizes(specs);
    else this.placePanels();
  };

  private placePanels() {
    // on the server every panel reads its start placement itself
    if (!Build.isBrowser) return;
    const mobile = this.resolvedDeviceMode === "mobile";
    const thickness = toThickness(this.gutterSize);
    const options: SplitterOptions = {
      layout: toLayout(this.layout),
      stacked: this.isStacked,
      thickness: mobile ? Math.max(thickness, MOBILE_GUTTER_SIZE) : thickness,
      disabled: this.disabled,
      pt: this.pt,
      unstyled: this.unstyled,
      changed: this.readPanels,
    };
    this.panels.forEach((panel, index) => {
      (panel as HTMLAnySplitterPanelElement).placement = {
        ...placementAt(this.specs, this.sizes, index, options),
        active: index === this.draggedGutter,
      };
    });
  }

  /** The splitter's own gutter an event comes from (it crosses the gutters of nested splitters too). */
  private gutterFrom(event: Event): { gutter: HTMLElement; index: number } | null {
    const gutter = event
      .composedPath()
      .find((node) => (node as HTMLElement).classList?.contains("any-splitter-gutter")) as HTMLElement;
    if (!gutter) return null;
    const index = this.panels.indexOf((gutter.getRootNode() as ShadowRoot).host as HTMLElement);
    return index < 0 ? null : { gutter, index };
  }

  private get isHorizontal(): boolean {
    return toLayout(this.layout) === "horizontal";
  }

  private get direction(): 1 | -1 {
    return this.isHorizontal && getComputedStyle(this.rootElement).direction === "rtl" ? -1 : 1;
  }

  private position(event: PointerEvent): number {
    return this.isHorizontal ? event.clientX : event.clientY;
  }

  private length(element: HTMLElement): number {
    const rect = element.getBoundingClientRect();
    return this.isHorizontal ? rect.width : rect.height;
  }

  private detail(index: number, originalEvent: Event | null): SplitterResizeEvent {
    return { index, sizes: [...this.sizes], originalEvent };
  }

  private onPointerDown = (event: PointerEvent) => {
    if (this.disabled || this.drag || !event.isPrimary || event.button !== 0) return;
    const source = this.gutterFrom(event);
    if (!source) return;
    const { gutter, index } = source;
    // no text selection while dragging; the gutter takes the focus, so the arrow keys work next
    event.preventDefault();
    gutter.focus({ preventScroll: true });
    try {
      gutter.setPointerCapture(event.pointerId);
    } catch {
      // the pointer is already gone: the drag ends with its pointerup or not at all
    }
    const panels = this.panels.reduce((total, panel) => total + this.length(panel), 0);
    this.drag = {
      index,
      gutter,
      pointerId: event.pointerId,
      origin: this.position(event),
      sizes: [...this.sizes],
      available: panels - this.length(gutter) * (this.panels.length - 1),
      direction: this.direction,
    };
    this.draggedGutter = index;
    gutter.addEventListener("pointermove", this.onPointerMove);
    gutter.addEventListener("pointerup", this.onPointerEnd);
    gutter.addEventListener("pointercancel", this.onPointerEnd);
    gutter.addEventListener("lostpointercapture", this.onPointerEnd);
    this.aOnResizeStart.emit(this.detail(index, event));
  };

  private onPointerMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId || drag.available <= 0) return;
    const moved = ((this.position(event) - drag.origin) * drag.direction * 100) / drag.available;
    this.sizes = moveGutter(this.specs, drag.sizes, drag.index, drag.sizes[drag.index] + moved);
  };

  private onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId === this.drag?.pointerId) this.endDrag(event);
  };

  private endDrag(event: Event | null) {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    this.draggedGutter = -1;
    const { gutter, pointerId, index } = drag;
    gutter.removeEventListener("pointermove", this.onPointerMove);
    gutter.removeEventListener("pointerup", this.onPointerEnd);
    gutter.removeEventListener("pointercancel", this.onPointerEnd);
    gutter.removeEventListener("lostpointercapture", this.onPointerEnd);
    if (gutter.hasPointerCapture?.(pointerId)) gutter.releasePointerCapture(pointerId);
    this.saveSizes();
    this.aOnResizeEnd.emit(this.detail(index, event));
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const source = this.gutterFrom(event);
    if (!source) return;
    const { index } = source;
    if (this.drag) {
      if (event.key !== "Escape") return;
      // Escape gives the drag up; a dialog around the splitter stays open
      event.preventDefault();
      event.stopPropagation();
      this.sizes = this.drag.sizes;
      this.endDrag(event);
      return;
    }
    const size = this.sizes[index];
    const { min, max } = gutterRange(this.specs, this.sizes, index);
    const [back, forward] = this.isHorizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const step = (Number(this.step) > 0 ? Number(this.step) : 5) * this.direction;
    const targets: Record<string, number> = { [back]: size - step, [forward]: size + step, Home: min, End: max };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const sizes = moveGutter(this.specs, this.sizes, index, targets[event.key]);
    if (sizes[index] === size) return;
    this.aOnResizeStart.emit(this.detail(index, event));
    this.sizes = sizes;
    this.saveSizes();
    this.aOnResizeEnd.emit(this.detail(index, event));
  };

  render() {
    const layout = toLayout(this.layout);
    const stacked = this.isStacked;
    const isEmpty = !this.sizes.length;
    const state = {
      deviceMode: this.resolvedDeviceMode,
      layout,
      stacked,
      disabled: this.disabled,
      resizing: this.draggedGutter >= 0,
      sizes: [...this.sizes],
      empty: isEmpty,
    };
    const rootPT = splitPT(getPT("splitter", "root", this.pt, { props: this, state, instance: this }, config.get("pt", {})));
    const nested = this.element.parentElement?.tagName.toLowerCase() === "any-splitter-panel";

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", nested && "any-splitter-nested", this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          ref={(element) => (this.rootElement = element)}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-splitter any-component",
            `any-splitter-${layout}`,
            stacked && "any-splitter-stacked",
            this.disabled && "any-splitter-disabled",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
          hidden={isEmpty}
          onPointerDown={this.onPointerDown}
          onKeyDown={this.onKeyDown}
        >
          <slot onSlotchange={this.readPanels}></slot>
        </div>
      </Host>
    );
  }
}
