import {
  Component,
  Host,
  h,
  Prop,
  Element,
  Watch,
  Event,
  EventEmitter,
  Listen,
  State,
} from "@stencil/core";
import { getRows, uuid } from "../../utils/utils";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyVirtualScrollerPassThroughOptions } from "./virtual-scroller-pt";
import { emitRenamed } from "../../utils/events";

/** Detail of the VirtualScroller `aOnLazyLoad` and `aOnClusterChange` events. */
export interface VirtualScrollerRangeEvent {
  /** Index of the first rendered item. */
  first: number;
  /** Number of items in a cluster. */
  rows: number;
}

/** Detail of the VirtualScroller `aOnClusterWillChange` event. */
export interface VirtualScrollerClusterWillChangeEvent {
  /** Index of the item the next cluster starts at. */
  next: number;
  /** Number of items in a cluster. */
  rows: number;
}

/** Detail of the VirtualScroller `aOnScrollProgress` event. */
export interface VirtualScrollerScrollProgressEvent {
  /** How far the list is scrolled, from 0 to 100. */
  progress: number;
}

/** Detail of the VirtualScroller `aOnItemClick` event. */
export interface VirtualScrollerItemClickEvent {
  /** The click on the item. */
  originalEvent: MouseEvent;
  /** Index of the clicked item in `items`. */
  index: number;
}

/**
 * Virtual Scroller renders large collections efficiently by keeping only the visible rows in the DOM.
 *
 * In mobile mode (`deviceMode`) the list scrolls with momentum and keeps its
 * scroll to itself (no scroll chaining into the page), and every row is at
 * least `--anyTouchTarget` tall; the row height is measured, so `itemSize`
 * smaller than that grows to it.
 *
 * @part root - Component root.
 * @part header - Header region.
 * @part scroller - Scroll container.
 * @part content - Content container.
 * @part footer - Footer region.
 * @slot header - Content rendered above the list.
 * @slot item - Template for a single row; the #=item.field# placeholders are replaced per item.
 * @slot loadingItem - Row placeholder rendered while a lazy page is loading.
 * @slot footer - Content rendered below the list.
 */
@Component({
  tag: "any-virtual-scroller",
  styleUrl: "virtual-scroller.scss",
  scoped: true,
})
export class AnyVirtualScroller {
  clusterize = null;
  rows: any[] = [];
  private visibilityIntervalId: any = null;
  private visibilityTimeoutId: any = null;
  instanceUuid: string = "";
  rowsInBlock: number = 10;
  blocksInCluster: number = 4;
  first: number = 0;
  firstInitCluster: boolean = false;
  private hasHeaderSlot: boolean;
  /** The scroll element the lazy-load listener is on. */
  private lazyScrollElement?: HTMLElement;
  private lazyScrollTimer?: number;

  @Element() private element: HTMLElement;

  /**
   * An array of objects to display
   */
  @Prop() items: any[] = [];

  /**
   * Max height of the content area in inline mode
   */
  @Prop() scrollerHeight: any = null;

  /**
   * Height of an item in the list
   */
  @Prop() itemSize: number = null;

  /**
   * Defines if data is loaded and interacted with in lazy manner
   */
  @Prop() lazy: boolean = false;

  /**
   * Number of rows to display per page
   */
  @Prop({ mutable: true }) rowsPerPage: number = null;

  /**
   * Inline style of the component
   */
  @Prop() anyStyle: any = null;

  /**
   * Presentation: `mobile` uses momentum scrolling contained in the list and
   * touch-sized rows, `desktop` the compact rows and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /**
   * Pass Through options for the virtual scroller sections.
   */
  @Prop() pt?: AnyVirtualScrollerPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  private isUnstyled = false;

  /**
   * Inline style of the component
   */
  @Prop() styleClass: string = null;

  /**
   * Tag name for supporting elements: spacing extra rows,
   * empty-data row. It will be determined by itself once data provided,
   * so it's optional. But if your data is not provided during
   * initialization - it is better to specify this option because
   * otherwise plugin will be unable to correctly render empty-data row.
   */
  @Prop() itemTag: string = "div";

  /**
   * Tag name of content element whwre items will be rendered
   */
  @Prop() contentElemTag: string = "div";

  /** Text of the placeholder shown when there are no items. */
  @Prop() emptyMessage: string = "No Data";

  /**
   * Text of the placeholder shown when there are no items.
   * @deprecated Use `emptyMessage`; this name is removed in 1.0.0.
   */
  @Prop() noDataText: string;

  /**
   * Threshold in milliseconds to delay lazy loading during scrolling
   */
  @Prop() delay: number = 250;

  /**
   * Class name of the content element where items will be rendered
   */
  @Prop() contentElemClass: string = null;

  /**
   * Class name of the scroll element
   */
  @Prop() scrollElemClass: string = null;

  /**
   * Class name of the item element
   */
  @Prop() itemElemClass: string = null;

  /**
   * Will be called on scrolling. Returns progress position
   */
  @Event() aOnScrollProgress: EventEmitter<VirtualScrollerScrollProgressEvent>;

  /**
   * Deprecated name of `aOnScrollProgress`, emitted with it until 1.0.0.
   * @deprecated Use `aOnScrollProgress`; this name is removed in 1.0.0.
   */
  @Event() scrollingProgress: EventEmitter<VirtualScrollerScrollProgressEvent>;

  /**
   * Will be called right after replacing previous cluster with new one
   */
  @Event() aOnClusterChange: EventEmitter<VirtualScrollerRangeEvent>;

  /**
   * Deprecated name of `aOnClusterChange`, emitted with it until 1.0.0.
   * @deprecated Use `aOnClusterChange`; this name is removed in 1.0.0.
   */
  @Event() clusterChanged: EventEmitter<VirtualScrollerRangeEvent>;

  /**
   * Will be called right before replacing previous cluster with new one
   */
  @Event() aOnClusterWillChange: EventEmitter<VirtualScrollerClusterWillChangeEvent>;

  /**
   * Deprecated name of `aOnClusterWillChange`, emitted with it until 1.0.0.
   * @deprecated Use `aOnClusterWillChange`; this name is removed in 1.0.0.
   */
  @Event() clusterWillChange: EventEmitter<VirtualScrollerClusterWillChangeEvent>;

  /**
   * Callback to invoke in lazy mode to load new data
   */
  @Event() aOnLazyLoad?: EventEmitter<VirtualScrollerRangeEvent>;

  /**
   * Callback when item is clicked
   */
  @Event() aOnItemClick?: EventEmitter<VirtualScrollerItemClickEvent>;

  @Listen("resize", { target: "window" })
  async handleWindowResize(_e: Event) {
    // Once the list is built, Clusterize follows resizes itself. Rebuilding it
    // here reset the scroll position whenever a phone's address bar hid during
    // a fling, and added one more lazy-load listener each time.
    if (this.clusterize) return;
    await this.checkAndLoadIfVisible();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.resolvedDeviceMode = mode;
    // the rows change height (touch-sized in mobile mode): render them again
    if (this.clusterize) this.itemsChanged();
  }

  /**
   * Minimum row height: a touch target in mobile mode. The rows are HTML
   * strings Clusterize inserts, outside the scoped styles, so it is inline.
   */
  private get rowMinHeight(): string | undefined {
    return this.resolvedDeviceMode === "mobile" && !this.isUnstyled
      ? "var(--anyTouchTarget, 2.75rem)"
      : undefined;
  }

  @Watch("items")
  async itemsChanged() {
    if (this.clusterize) {
      let itemSlotNode = this.element
        .querySelector('[slot="item"]')
        .cloneNode(true) as HTMLElement;
      // Stencil marks scoped slot content hidden; cloned virtual rows must be visible.
      itemSlotNode.removeAttribute("hidden");
      let loadingItemSlotNode = null;
      let loadingItemSlotNodeHTML = null;
      if (this.lazy) {
        loadingItemSlotNode = this.element
          .querySelector('[slot="loadingItem"]')
          .cloneNode(true) as HTMLElement;
        loadingItemSlotNodeHTML = loadingItemSlotNode.outerHTML;
      }

      let rows = [];
      rows = await getRows(
        this.itemTag,
        this.items,
        this.itemSize,
        itemSlotNode.outerHTML,
        null,
        null,
        this.itemElemClass,
        loadingItemSlotNodeHTML,
        this.rowMinHeight
      );
      this.clusterize.update(rows);
      this.clusterize.refresh(true);
    }
  }

  connectedCallback() {
    this.deviceModeController.connect();
    this.instanceUuid = uuid();
    if (!this.rowsPerPage) {
      this.rowsPerPage = this.rowsInBlock * this.blocksInCluster;
    } else {
      this.rowsInBlock = this.rowsPerPage / this.blocksInCluster;
    }
  }

  async componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasHeaderSlot = !!this.element.querySelector('[slot="header"]');

    // if (!this.items) this.items = [];
  }

  async componentDidLoad() {
    await this.checkAndLoadIfVisible();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    // the touch-sized row height is inline on the rows
    if (this.clusterize) this.itemsChanged();
  }

  async checkAndLoadIfVisible() {
    this.clearVisibilityTimers();
    const contentEl = this.element.querySelector(
      "#any-virtualscroller-content-" + this.instanceUuid
    ) as HTMLElement;
    const checkVisibility = async () => {
      const isContentElVisible = await this.isElementVisible(contentEl);
      if (isContentElVisible && this.items.length > 0) {
        this.clearVisibilityTimers();
        this.visibilityTimeoutId = setTimeout(async () => {
          if (this.clusterize) this.clusterize.clear();
          await this.loadVirtual();
        });
      }
    };

    this.visibilityIntervalId = setInterval(checkVisibility, 1000); // Check every 1000 milliseconds (1 second)
    checkVisibility(); // Check immediately
  }

  private clearVisibilityTimers() {
    if (this.visibilityIntervalId) {
      clearInterval(this.visibilityIntervalId);
      this.visibilityIntervalId = null;
    }
    if (this.visibilityTimeoutId) {
      clearTimeout(this.visibilityTimeoutId);
      this.visibilityTimeoutId = null;
    }
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.clearVisibilityTimers();
    this.detachLazyScroll();
  }

  /**
   * Emits `aOnLazyLoad` once the list stops scrolling (after `delay` ms
   * without a scroll event, so a fling loads the page it settles on). One
   * listener per scroll element, however often the list is rebuilt.
   */
  private attachLazyScroll(scrollElement: HTMLElement) {
    if (!scrollElement || this.lazyScrollElement === scrollElement) return;
    this.detachLazyScroll();
    this.lazyScrollElement = scrollElement;
    scrollElement.addEventListener("scroll", this.onLazyScroll, { passive: true });
  }

  private detachLazyScroll() {
    window.clearTimeout(this.lazyScrollTimer);
    this.lazyScrollElement?.removeEventListener("scroll", this.onLazyScroll);
    this.lazyScrollElement = undefined;
  }

  private readonly onLazyScroll = () => {
    window.clearTimeout(this.lazyScrollTimer);
    this.lazyScrollTimer = window.setTimeout(() => {
      if (this.lazy) {
        this.aOnLazyLoad.emit({
          first: this.first,
          rows: this.rowsPerPage,
        });
      }
    }, this.delay);
  };

  async isElementVisible(element) {
    // No element or no IntersectionObserver (older browsers, jsdom/spec tests):
    // treat the content as visible instead of throwing inside the promise.
    if (!element || typeof IntersectionObserver === "undefined") {
      return true;
    }
    return new Promise((resolve) => {
      const options = {
        root: null,
        rootMargin: "0px",
        threshold: 0,
      };

      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          observer.disconnect();
          resolve(true);
        }
      }, options);

      observer.observe(element);
    });
  }

  async loadVirtual() {
    let itemSlotNode = this.element
      .querySelector('[slot="item"]')
      .cloneNode(true) as HTMLElement;
    itemSlotNode.removeAttribute("hidden");
    if (this.lazy) {
      itemSlotNode = this.element
        .querySelector('[slot="loadingItem"]')
        .cloneNode(true) as HTMLElement;
    }
    this.rows = await getRows(
      this.itemTag,
      this.items,
      this.itemSize,
      itemSlotNode.outerHTML,
      0,
      this.rowsInBlock * this.blocksInCluster,
      this.itemElemClass,
      undefined,
      this.rowMinHeight
    );
    // initialilze Clusterize after worker get back prepared rows data
    await this.initClusterize();
    // ok. now get rest of rows and update Clusterize
    this.rows = await getRows(
      this.itemTag,
      this.items,
      this.itemSize,
      itemSlotNode.outerHTML,
      this.rowsInBlock * this.blocksInCluster,
      null,
      this.itemElemClass,
      undefined,
      this.rowMinHeight
    );
    if (this.clusterize) {
      this.clusterize.append(this.rows);
      this.clusterize.refresh(true);
    }

    this.attachLazyScroll(
      this.element.querySelector(
        "#any-virtualscroller-scroll-" + this.instanceUuid
      ) as HTMLElement
    );
  }

  async initClusterize(): Promise<void> {
    // Clusterize.js touches `document` as soon as its module is evaluated, so it
    // is loaded here, in the browser, and not with the component: importing
    // `dist/components` in Node (React server components, SSR) stays safe.
    const { default: Clusterize } = await import("clusterize.js");
    // a rebuild (the list became visible again) replaces the old instance
    this.clusterize?.destroy(true);
    this.clusterize = new Clusterize({
      rows: this.rows,
      scrollElem: this.element.querySelector(
        "#any-virtualscroller-scroll-" + this.instanceUuid
      ),
      contentElem: this.element.querySelector(
        "#any-virtualscroller-content-" + this.instanceUuid
      ),
      rows_in_block: this.rowsInBlock,
      blocks_in_cluster: this.blocksInCluster,
      tag: this.itemTag,
      no_data_text: this.noDataText ?? this.emptyMessage,
      // show_no_data_row: false,
      // no_data_class: "any-no-data",
      callbacks: {
        clusterChanged: () => {
          const contentEl = this.element.querySelector(
            "#any-virtualscroller-content-" + this.instanceUuid
          ) as HTMLElement;
          const firstItemInCluster = contentEl.getElementsByClassName(
            "any-virtual-scroll-item"
          )[0] as HTMLElement;
          this.defineVscrollItemClick();
          if (firstItemInCluster)
            this.first = parseInt(
              firstItemInCluster.getAttribute("data-index")
            );
          // console.log("CLUSTER CHANGED", this.rows);
          emitRenamed(this.aOnClusterChange, this.clusterChanged, {
            first: this.first,
            rows: this.rowsPerPage,
          });
        },
        clusterWillChange: () => {
          const next =
            this.first + this.rowsPerPage >= this.items.length
              ? this.items.length - 1
              : this.first + this.rowsPerPage;
          emitRenamed(this.aOnClusterWillChange, this.clusterWillChange, {
            next: next,
            rows: this.rowsPerPage,
          });
          if (!this.firstInitCluster && this.lazy) {
            this.aOnLazyLoad.emit({
              first: this.first,
              rows: this.rowsPerPage,
            });
          }
        },
        scrollingProgress: (progress) => {
          emitRenamed(this.aOnScrollProgress, this.scrollingProgress, {
            progress: progress,
          });
        },
      },
    });

    this.firstInitCluster = true;
  }

  defineVscrollItemClick() {
    let self = this;
    let anchors = this.element.querySelectorAll(".any-virtual-scroll-item");
    for (let i = 0; i < anchors.length; i++) {
      var anchor = anchors[i] as HTMLElement;
      anchor.onclick = function (e) {
        const item = this as HTMLElement;
        self.aOnItemClick.emit({
          originalEvent: e,
          index: parseInt(item.getAttribute("data-index")),
        });
      };
    }
  }

  render() {
    const rootPT = splitPT(
      getPT(
        "virtual-scroller",
        "root",
        this.pt,
        { props: this, state: {}, instance: this },
        config.get("pt", {})
      )
    );
    const scrollerPT = splitPT(
      getPT(
        "virtual-scroller",
        "scroller",
        this.pt,
        { props: this, state: {}, instance: this },
        config.get("pt", {})
      )
    );
    const contentPT = splitPT(
      getPT(
        "virtual-scroller",
        "content",
        this.pt,
        { props: this, state: {}, instance: this },
        config.get("pt", {})
      )
    );
    const headerPT = splitPT(
      getPT(
        "virtual-scroller",
        "header",
        this.pt,
        { props: this, state: {}, instance: this },
        config.get("pt", {})
      )
    );
    const footerPT = splitPT(
      getPT(
        "virtual-scroller",
        "footer",
        this.pt,
        { props: this, state: {}, instance: this },
        config.get("pt", {})
      )
    );

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={this.isUnstyled ? "any-unstyled" : undefined}
      >
        <div class="any-element">
          <div style={{ display: "none" }}>
            <slot name="item" />
            <slot name="loadingItem" />
          </div>
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-component any-virtualscroller",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
          >
            {this.hasHeaderSlot && (
              <div
                {...headerPT.attrs}
                part={classNames("header", headerPT.part)}
                class={classNames("any-virtualscroller-header", headerPT.class)}
                style={headerPT.style}
              >
                <slot name="header" />
              </div>
            )}
            <div
              {...scrollerPT.attrs}
              id={"any-virtualscroller-scroll-" + this.instanceUuid}
              part={classNames("scroller", scrollerPT.part)}
              class={classNames(
                "any-virtualscroller-scroll clusterize-scroll",
                scrollerPT.class
              )}
              style={mergeStyles(
                { height: this.scrollerHeight },
                scrollerPT.style
              )}
            >
              <this.contentElemTag
                {...contentPT.attrs}
                id={"any-virtualscroller-content-" + this.instanceUuid}
                part={classNames("content", contentPT.part)}
                class={classNames(
                  "any-virtualscroller-content clusterize-content",
                  this.contentElemClass,
                  contentPT.class
                )}
                style={contentPT.style}
              >
                <this.itemTag
                  class="clusterize-no-data"
                  anyStyle={{ zIndex: 100 }}
                ></this.itemTag>
              </this.contentElemTag>
            </div>
            <div
              {...footerPT.attrs}
              part={classNames("footer", footerPT.part)}
              class={classNames("any-virtualscroller-footer", footerPT.class)}
              style={footerPT.style}
            >
              <slot name="footer" />
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
