import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { watchForOptions } from "../../utils/watch-options";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { isTouchPointer } from "../../utils/long-press";
import type { AnyTabViewPassThroughOptions } from "./tab-view-pt";
import { containComponentEvents } from "../../utils/events";

/** How far a finger has to travel sideways on the panels to change the tab. */
const SWIPE_DISTANCE_PX = 56;
/** How much more sideways than vertical a move has to be to count as a swipe. */
const SWIPE_RATIO = 1.5;

/** Detail of `aOnTabChange`. */
export interface TabViewChangeEvent {
  /** Index of the tab that became active. */
  index: number;
  /** The click, key or touch event that activated it. */
  originalEvent?: Event;
}

/**
 * TabView groups content into tabs: each `any-tab-panel` child is a tab, its
 * `header` the tab title. The tab list follows the WAI-ARIA tabs pattern: it
 * is one tab stop, Arrow Left/Right (skipping disabled tabs), Home and End
 * move to a tab and open it, Enter and Space open the focused tab.
 * In mobile mode (`deviceMode`) the tabs are touch-sized, the tab list scrolls
 * sideways with fade edges where tabs are cut off, the active tab is scrolled
 * into view, and `swipeable` lets a sideways swipe on the panels move to the
 * next or previous tab without blocking vertical scrolling.
 *
 * @slot - The `any-tab-panel` elements.
 *
 * @part root - The component root.
 * @part nav - The tab navigation list.
 * @part tab - A tab list item.
 * @part navLink - The clickable tab.
 * @part title - The tab title.
 * @part panel - The panels container.
 * @part ink - The ripple ink of a tab (from `any-ripple-effect`).
 * @part any-ink - Deprecated: use `ink`; removed in 1.0.0.
 */
@Component({
  tag: "any-tab-view",
  styleUrl: "tab-view.scss",
  shadow: true,
})
export class TabView {
  private didInit: boolean = false;
  private mutationO?: MutationObserver;
  private navContent?: HTMLElement;
  private resizeObserver?: ResizeObserver;
  /** The active index the tab list was last scrolled to. */
  private scrolledIndex: number = null;
  /** A finger on the panels in mobile mode, when `swipeable`. */
  private swipe?: { id: number; x: number; y: number; horizontal?: boolean };

  @State() tabPanels: NodeListOf<HTMLAnyTabPanelElement>;
  @State() tabs: HTMLAnyTabPanelElement[];
  @State() _activeIndex: number = null;

  @Element() private element: HTMLElement;

  /**
   * Index of the active tab to change selected tab programmatically.
   */
  @Prop({ mutable: true }) activeIndex: number = 0;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the tab view sections.
   */
  @Prop() pt?: AnyTabViewPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Mobile: a sideways swipe on the panels moves to the next or previous
   * enabled tab. Vertical scrolling keeps working (the panels only claim
   * sideways moves), and a swipe that starts inside a sideways scrolling
   * element is left to that element.
   */
  @Prop() swipeable: boolean = false;

  /**
   * Desktop or mobile presentation: `mobile` uses touch-sized tabs, a tab list
   * that scrolls sideways with fade edges and keeps the active tab in view, and
   * honours `swipeable`; `desktop` keeps the compact tabs and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Emitted when the user opens a tab (a click, the keyboard or a swipe); not
   * when `activeIndex` is set from code.
   */
  @Event() aOnTabChange: EventEmitter<TabViewChangeEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Tabs are cut off at the start of the scrolled tab list. */
  @State() fadeStart = false;

  /** Tabs are cut off at the end of the scrolled tab list. */
  @State() fadeEnd = false;

  private isUnstyled = false;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  @Watch("activeIndex")
  activeIndexChanged(newValue: number) {
    if (this.didInit && this.mutationO) {
      this._activeIndex = newValue;

      if (
        this.tabs &&
        this.tabs.length &&
        this._activeIndex != null &&
        this.tabs.length > this._activeIndex
      ) {
        const selected = this.findSelectedTab();
        if (selected) selected.selected = false;
        this.tabs[this._activeIndex].selected = true;
      }
    }
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.initTabs();
    this.activeIndexChanged(this.activeIndex);
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    this.didInit = true;
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (typeof ResizeObserver !== "undefined" && this.navContent) {
      this.resizeObserver = new ResizeObserver(() => this.updateFades());
      this.resizeObserver.observe(this.navContent);
    }
    this.updateFades();
  }

  componentDidRender() {
    const active = this.activeTabIndex();
    if (active !== this.scrolledIndex) {
      this.scrolledIndex = active;
      this.scrollTabIntoView(active);
    }
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  async connectedCallback() {
    this.deviceModeController.connect();
    this.mutationO = watchForOptions(this.element, "li", async () => {});
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    if (this.mutationO) {
      this.mutationO.disconnect();
      this.mutationO = undefined;
    }
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.swipe = undefined;
    this.resolvedDeviceMode = mode;
    // the tab size changes: measure the overflow and keep the active tab in view
    this.scrolledIndex = null;
    window.requestAnimationFrame?.(() => this.updateFades());
  }

  initTabs(): void {
    this.tabPanels = this.element.querySelectorAll("any-tab-panel");
    this.tabs = Array.from(this.tabPanels);
    let selectedTab: HTMLAnyTabPanelElement = this.findSelectedTab();

    if (!selectedTab && this.tabs.length) {
      if (this.activeIndex != null && this.tabs.length > this.activeIndex)
        this.tabs[this.activeIndex].selected = true;
      else this.tabs[0].selected = true;
    }
  }

  findSelectedTab() {
    for (let i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].selected) {
        return this.tabs[i];
      }
    }
    return null;
  }

  private activeTabIndex() {
    return this.tabs?.findIndex((tab) => tab.selected) ?? -1;
  }

  open(event: Event, tab: HTMLAnyTabPanelElement, index: number) {
    if (tab.disabled) {
      if (event) {
        event.preventDefault();
      }
      return;
    }

    if (!tab.selected) {
      let selectedTab: HTMLAnyTabPanelElement = this.findSelectedTab();
      if (selectedTab) {
        selectedTab.selected = false;
      }

      tab.selected = true;
      this._activeIndex = index;
      this.activeIndex = index;
      this.aOnTabChange.emit({ index, originalEvent: event });
    }

    if (event) {
      event.preventDefault();
    }
  }

  /** The enabled tab `step` places away from `from` (wrapping), or -1. */
  private enabledTab(from: number, step: 1 | -1, wrap = true) {
    const count = this.tabs.length;
    for (let offset = 1; offset <= count; offset++) {
      const index = from + step * offset;
      if (!wrap && (index < 0 || index >= count)) return -1;
      const wrapped = (index + count) % count;
      if (!this.tabs[wrapped].disabled) return wrapped;
    }
    return -1;
  }

  /** Opens the tab at `index` and moves the focus to it (keyboard, swipe). */
  private openAndFocus(event: Event, index: number, focus: boolean) {
    if (index < 0) return;
    this.open(event, this.tabs[index], index);
    if (!focus) return;
    // Focus at once: the tab is already rendered, and a focus deferred to the next
    // frame let a quick second key reach the previous tab, which then moved on
    // from the wrong place. Only a tab that is not rendered yet waits a frame.
    const tab = () =>
      this.element.shadowRoot?.querySelector(`[data-tab-index="${index}"]`) as HTMLElement;
    if (tab()) tab().focus();
    else window.requestAnimationFrame?.(() => tab()?.focus());
  }

  private onTabKeyDown(event: KeyboardEvent, index: number) {
    const tab = this.tabs[index];
    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft": {
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        this.openAndFocus(event, this.enabledTab(index, step), true);
        break;
      }
      case "Home":
        event.preventDefault();
        this.openAndFocus(event, this.enabledTab(-1, 1, false), true);
        break;
      case "End":
        event.preventDefault();
        this.openAndFocus(event, this.enabledTab(this.tabs.length, -1, false), true);
        break;
      case "Enter":
      case " ":
        this.open(event, tab, index);
        break;
    }
  }

  /** Marks the ends of the tab list where tabs are cut off (fade edges). */
  private updateFades() {
    const nav = this.navContent;
    if (!nav) return;
    const start = nav.scrollLeft > 1;
    const end = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
    if (start !== this.fadeStart) this.fadeStart = start;
    if (end !== this.fadeEnd) this.fadeEnd = end;
  }

  /** Scrolls the tab list, not the page, so the tab at `index` is fully visible. */
  private scrollTabIntoView(index: number) {
    const nav = this.navContent;
    if (!nav || index < 0) return;
    const link = nav.querySelector(`[data-tab-index="${index}"]`) as HTMLElement;
    const item = link?.parentElement;
    if (!item) return;
    const navRect = nav.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    // leave room for the fade edge, so the tab is not drawn under it
    const margin = this.isMobile ? 24 : 0;
    let left = nav.scrollLeft;
    if (rect.left < navRect.left + margin) left += rect.left - navRect.left - margin;
    else if (rect.right > navRect.right - margin) left += rect.right - navRect.right + margin;
    else return;
    nav.scrollTo?.({ left: Math.max(0, left) });
  }

  /** Whether a press starts inside an element that scrolls sideways itself. */
  private inSidewaysScroller(event: PointerEvent, panels: HTMLElement) {
    for (const node of event.composedPath()) {
      if (node === panels) return false;
      if (!(node instanceof HTMLElement)) continue;
      if (node.scrollWidth > node.clientWidth + 1) {
        const overflow = getComputedStyle(node).overflowX;
        if (overflow === "auto" || overflow === "scroll") return true;
      }
    }
    return false;
  }

  private readonly onPanelsPointerDown = (event: PointerEvent) => {
    this.swipe = undefined;
    if (!this.isMobile || !this.swipeable || !isTouchPointer(event) || !event.isPrimary) return;
    if (this.inSidewaysScroller(event, event.currentTarget as HTMLElement)) return;
    this.swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };

  private readonly onPanelsPointerMove = (event: PointerEvent) => {
    const swipe = this.swipe;
    if (!swipe || swipe.id !== event.pointerId || swipe.horizontal !== undefined) return;
    const dx = Math.abs(event.clientX - swipe.x);
    const dy = Math.abs(event.clientY - swipe.y);
    if (dx < 10 && dy < 10) return;
    // decide once: a mostly vertical move is the page's scroll, not a swipe
    swipe.horizontal = dx > dy * SWIPE_RATIO;
    if (!swipe.horizontal) this.swipe = undefined;
  };

  private readonly onPanelsPointerUp = (event: PointerEvent) => {
    const swipe = this.swipe;
    this.swipe = undefined;
    if (!swipe || swipe.id !== event.pointerId || !swipe.horizontal) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (Math.abs(dx) < SWIPE_DISTANCE_PX || Math.abs(dx) < Math.abs(dy) * SWIPE_RATIO) return;
    const active = this.activeTabIndex();
    // a swipe to the left brings the next tab in, as on a carousel
    const next = this.enabledTab(active, dx < 0 ? 1 : -1, false);
    this.openAndFocus(event, next, false);
  };

  private readonly onPanelsPointerCancel = () => {
    this.swipe = undefined;
  };

  render() {
    const ptContext = {
      props: this,
      state: {
        activeIndex: this._activeIndex,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("tab-view", "root", this.pt, ptContext, globalPT)
    );
    const navPT = splitPT(
      getPT("tab-view", "nav", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("tab-view", "panel", this.pt, ptContext, globalPT)
    );
    const active = this.activeTabIndex();
    // the tab list is one tab stop: the active tab, or the first enabled one
    const focusable = active >= 0 && !this.tabs[active].disabled
      ? active
      : this.tabs.findIndex((tab) => !tab.disabled);
    const swipeable = this.isMobile && this.swipeable;

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={this.isUnstyled ? "any-unstyled" : undefined}
      >
        <div class="any-element">
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-tabview any-component",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
          >
            <div
              class={classNames(
                "any-tabview-nav-container",
                this.fadeStart && "any-tabview-fade-start",
                this.fadeEnd && "any-tabview-fade-end"
              )}
            >
              <div
                class="any-tabview-nav-content"
                ref={(element) => (this.navContent = element)}
                onScroll={() => this.updateFades()}
              >
                <ul
                  {...navPT.attrs}
                  part={classNames("nav", navPT.part)}
                  class={classNames("any-tabview-nav", navPT.class)}
                  style={navPT.style}
                  role="tablist"
                >
                  {this.tabs.map(
                    (tab: HTMLAnyTabPanelElement, index: number) => {
                      const tabCtx = {
                        props: this,
                        state: {
                          selected: tab.selected,
                          disabled: tab.disabled,
                          index,
                          deviceMode: this.resolvedDeviceMode,
                        },
                        instance: this,
                      };
                      const tabPT = splitPT(
                        getPT("tab-view", "tab", this.pt, tabCtx, globalPT)
                      );
                      const navLinkPT = splitPT(
                        getPT("tab-view", "navLink", this.pt, tabCtx, globalPT)
                      );
                      const titlePT = splitPT(
                        getPT("tab-view", "title", this.pt, tabCtx, globalPT)
                      );

                      return (
                        <li
                          {...tabPT.attrs}
                          role="presentation"
                          part={classNames("tab", tabPT.part)}
                          class={classNames(
                            tab.selected && "any-highlight",
                            tab.disabled && "any-disabled",
                            tabPT.class
                          )}
                          style={tabPT.style}
                        >
                          <a
                            {...navLinkPT.attrs}
                            role="tab"
                            part={classNames("navLink", navLinkPT.part)}
                            class={classNames(
                              "any-tabview-nav-link",
                              navLinkPT.class
                            )}
                            style={navLinkPT.style}
                            data-tab-index={index}
                            aria-selected={tab.selected ? "true" : "false"}
                            aria-disabled={tab.disabled ? "true" : undefined}
                            onClick={(e: Event) => this.open(e, tab, index)}
                            onKeyDown={(e: KeyboardEvent) =>
                              this.onTabKeyDown(e, index)
                            }
                            tabindex={index === focusable ? 0 : -1}
                          >
                            <span
                              {...titlePT.attrs}
                              part={classNames("title", titlePT.part)}
                              class={classNames(
                                "any-tabview-title",
                                titlePT.class
                              )}
                              style={titlePT.style}
                            >
                              {tab.header}
                            </span>
                            <any-ripple-effect exportparts="ink, any-ink"></any-ripple-effect>
                          </a>
                        </li>
                      );
                    }
                  )}
                </ul>
              </div>
            </div>
            <div
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              class={classNames(
                "any-tabview-panels",
                swipeable && "any-tabview-swipeable",
                panelPT.class
              )}
              style={panelPT.style}
              onPointerDown={this.onPanelsPointerDown}
              onPointerMove={this.onPanelsPointerMove}
              onPointerUp={this.onPanelsPointerUp}
              onPointerCancel={this.onPanelsPointerCancel}
            >
              <slot></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
