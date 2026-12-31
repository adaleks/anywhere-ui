import {
  AttrDeserialize,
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
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { isIconifyIcon, renderIconify } from "../../utils/iconify";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyBreadcrumbPassThroughOptions } from "./breadcrumb-pt";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

/** Sections of the mobile sheet with the hidden items, forwarded to `any-overlay`. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"];

/**
 * Breadcrumb displays the current page location in a hierarchy.
 *
 * In mobile mode (`deviceMode`) the trail stays on one line: with more than
 * three items the middle ones collapse into an overflow button that lists
 * them in a bottom sheet, long labels are truncated, and the links are
 * touch-sized.
 *
 * @part root - The host element.
 * @part list - The ordered list.
 * @part item - An item wrapper.
 * @part link - The item link.
 * @part separator - The separator.
 * @part icon - The optional icon.
 * @part label - The label.
 * @part overflow - Mobile: the button that opens the collapsed middle items.
 */
@Component({
  tag: "any-breadcrumb",
  styleUrl: "breadcrumb.scss",
  shadow: true,
})
export class AnyBreadcrumb {
  private isUnstyled = false;

  @Element() element: HTMLElement;

  /**
   * Breadcrumb items.
   */
  @Prop() items: MenuItem[] = [];

  /** Reads `items` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("items")
  protected itemsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /**
   * Separator between items.
   */
  @Prop() separator: string = "/";

  /**
   * Inline style of the breadcrumb.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the breadcrumb.
   */
  @Prop() styleClass: string = null;

  /**
   * Accessible label for the navigation landmark.
   */
  @Prop() ariaLabel: string = "Breadcrumb";

  /**
   * Pass Through options for the breadcrumb sections.
   */
  @Prop() pt?: AnyBreadcrumbPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Mobile: accessible name of the overflow button and title of the sheet that
   * lists the collapsed middle items.
   */
  @Prop() overflowLabel: string = "More pages";

  /**
   * Desktop or mobile presentation: `mobile` keeps the trail on one line,
   * collapses the middle items into an overflow button with a bottom sheet
   * (when there are more than three), truncates long labels and uses
   * touch-sized links; `desktop` shows every item and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Emitted when an item is selected (also from the mobile sheet).
   */
  @Event() aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Mobile: whether the sheet with the collapsed items is open. */
  @State() sheetVisible: boolean = false;

  private sheetMenu?: HTMLAnyMenuElement;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.sheetVisible = false;
    this.resolvedDeviceMode = mode;
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("items")
  itemsChanged() {
    this.sheetVisible = false;
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private select(item: MenuItem, event: Event) {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    const detail: MenuItemCommandEvent = { originalEvent: event, item };
    try {
      item.command?.(detail);
    } finally {
      this.aOnItemSelect.emit(detail);
    }
  }

  /** An item picked in the sheet: any-menu already ran its command. */
  private readonly onSheetItemSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.stopPropagation();
    this.sheetVisible = false;
    const detail = event.detail;
    this.aOnItemSelect.emit(detail);
    const { item, originalEvent } = detail;
    // like a link: a listener keeps the page with originalEvent.preventDefault()
    if (!item.url || item.disabled || originalEvent?.defaultPrevented) return;
    if (item.target && item.target !== "_self") {
      window.open(item.url, item.target, "noopener");
    } else {
      window.location.assign(item.url);
    }
  };

  /** The sheet asks to close (swipe, backdrop, Escape, close button). */
  private readonly onSheetDismiss = (event: CustomEvent) => {
    event.stopPropagation();
    this.sheetVisible = false;
  };

  /** any-overlay's own events stay inside the breadcrumb. */
  private readonly stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onSheetShow = (event: Event) => {
    event.stopPropagation();
    this.sheetMenu?.setFocus();
  };

  private renderSheet(hidden: MenuItem[], ptContext: any, globalPT: any) {
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("breadcrumb", section, this.pt, ptContext, globalPT),
      ])
    );
    return (
      <any-overlay
        visible={this.sheetVisible}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={this.overflowLabel}
        showClose={true}
        unstyled={this.isUnstyled}
        pt={sheetPT}
        onAOnDismiss={this.onSheetDismiss}
        onAOnShowStart={this.stopOverlayEvent}
        onAOnHideStart={this.stopOverlayEvent}
        onAOnShow={this.onSheetShow}
        onAOnHide={this.stopOverlayEvent}
      >
        <any-menu
          ref={(element) => (this.sheetMenu = element)}
          items={hidden}
          deviceMode="mobile"
          ariaLabel={this.overflowLabel}
          unstyled={this.isUnstyled}
          onAOnItemSelect={this.onSheetItemSelect}
        />
      </any-overlay>
    );
  }

  render() {
    const mobile = this.resolvedDeviceMode === "mobile";
    const ptContext = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, sheetVisible: this.sheetVisible },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const sections = {
      root: splitPT(
        getPT("breadcrumb", "root", this.pt, ptContext, globalPT)
      ),
      list: splitPT(
        getPT("breadcrumb", "list", this.pt, ptContext, globalPT)
      ),
      item: splitPT(
        getPT("breadcrumb", "item", this.pt, ptContext, globalPT)
      ),
      link: splitPT(
        getPT("breadcrumb", "link", this.pt, ptContext, globalPT)
      ),
      separator: splitPT(
        getPT("breadcrumb", "separator", this.pt, ptContext, globalPT)
      ),
      icon: splitPT(
        getPT("breadcrumb", "icon", this.pt, ptContext, globalPT)
      ),
      label: splitPT(
        getPT("breadcrumb", "label", this.pt, ptContext, globalPT)
      ),
      overflow: splitPT(
        getPT("breadcrumb", "overflow", this.pt, ptContext, globalPT)
      ),
    };
    const all = (this.items ?? []).filter((item) => item && item.visible !== false);
    // mobile: the first item, the overflow button and the current page
    const collapsed = mobile && all.length > 3;
    const hidden = collapsed ? all.slice(1, -1) : [];
    const items = collapsed ? [all[0], all[all.length - 1]] : all;

    return (
      <Host
        {...sections.root.attrs}
        part={classNames("root", sections.root.part)}
        class={classNames(
          "any-breadcrumb-host",
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          sections.root.class
        )}
        style={mergeStyles(this.anyStyle, sections.root.style)}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <nav aria-label={this.ariaLabel}>
          <ol
            {...sections.list.attrs}
            part={classNames("list", sections.list.part)}
            class={classNames("any-breadcrumb-list", sections.list.class)}
            style={sections.list.style}
          >
            {items.map((item, index) => {
              const last = index === items.length - 1;
              const overflow = collapsed && index === 0 && (
                <li
                  {...sections.item.attrs}
                  part={classNames("item", sections.item.part)}
                  class={classNames(
                    "any-breadcrumb-item",
                    "any-breadcrumb-overflow-item",
                    sections.item.class
                  )}
                  style={sections.item.style}
                >
                  <button
                    {...sections.overflow.attrs}
                    type="button"
                    part={classNames("overflow", sections.overflow.part)}
                    class={classNames("any-breadcrumb-overflow", sections.overflow.class)}
                    style={sections.overflow.style}
                    aria-label={this.overflowLabel}
                    aria-haspopup="dialog"
                    aria-expanded={`${this.sheetVisible}`}
                    onClick={() => (this.sheetVisible = true)}
                  >
                    <span aria-hidden="true">…</span>
                  </button>
                  <span
                    {...sections.separator.attrs}
                    part={classNames("separator", sections.separator.part)}
                    class={classNames(
                      "any-breadcrumb-separator",
                      sections.separator.class
                    )}
                    style={sections.separator.style}
                    aria-hidden="true"
                  >
                    {this.separator}
                  </span>
                </li>
              );
              const content = [
                item.icon ? (
                  item.icon.startsWith("text:") ? (
                    <span
                      {...sections.icon.attrs}
                      part={classNames("icon", sections.icon.part)}
                      class={classNames(
                        "any-breadcrumb-icon",
                        "any-breadcrumb-icon-text",
                        sections.icon.class
                      )}
                      style={sections.icon.style}
                      aria-hidden="true"
                    >
                      {item.icon.slice(5)}
                    </span>
                  ) : (
                    <i
                      {...sections.icon.attrs}
                      part={classNames("icon", sections.icon.part)}
                      class={classNames(
                        "any-breadcrumb-icon",
                        isIconifyIcon(item.icon) ? null : item.icon,
                        sections.icon.class
                      )}
                      ref={(el) => renderIconify(el, item.icon)}
                      style={sections.icon.style}
                      aria-hidden="true"
                    />
                  )
                ) : null,
                <span
                  {...sections.label.attrs}
                  part={classNames("label", sections.label.part)}
                  class={classNames(
                    "any-breadcrumb-label",
                    sections.label.class
                  )}
                  style={sections.label.style}
                >
                  {item.label}
                </span>,
              ];
              const node = (
                <li
                  {...sections.item.attrs}
                  part={classNames("item", sections.item.part)}
                  class={classNames(
                    "any-breadcrumb-item",
                    sections.item.class
                  )}
                  style={sections.item.style}
                  aria-current={last ? "page" : undefined}
                >
                  {item.url && !item.disabled ? (
                    <a
                      {...sections.link.attrs}
                      part={classNames("link", sections.link.part)}
                      class={classNames(
                        "any-breadcrumb-link",
                        sections.link.class
                      )}
                      style={sections.link.style}
                      href={item.url}
                      target={item.target}
                      onClick={(event) => this.select(item, event)}
                    >
                      {content}
                    </a>
                  ) : (
                    <span
                      {...sections.link.attrs}
                      part={classNames("link", sections.link.part)}
                      class={classNames(
                        "any-breadcrumb-link",
                        item.disabled && "any-breadcrumb-link-disabled",
                        sections.link.class
                      )}
                      style={sections.link.style}
                      role={last ? undefined : "link"}
                      tabindex={!last && !item.disabled ? 0 : undefined}
                      onClick={(event) => this.select(item, event)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          this.select(item, event);
                        }
                      }}
                    >
                      {content}
                    </span>
                  )}
                  {!last && (
                    <span
                      {...sections.separator.attrs}
                      part={classNames("separator", sections.separator.part)}
                      class={classNames(
                        "any-breadcrumb-separator",
                        sections.separator.class
                      )}
                      style={sections.separator.style}
                      aria-hidden="true"
                    >
                      {this.separator}
                    </span>
                  )}
                </li>
              );
              return overflow ? [node, overflow] : node;
            })}
          </ol>
        </nav>
        {mobile && this.renderSheet(hidden, ptContext, globalPT)}
      </Host>
    );
  }
}
