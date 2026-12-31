import {
  AttrDeserialize,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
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
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import {
  hasSubmenu,
  isMenuSeparator,
  visibleMenuItems,
} from "../../utils/menu-model";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyMenuPassThroughOptions } from "./menu-pt";
import { parseJsonAttribute } from "../../utils/json-attribute";

/**
 * Menu displays a vertical or horizontal list of commands and nested submenus.
 * In mobile mode (`deviceMode`) the menu is a vertical list of touch-sized
 * items and a submenu opens in place (drill-down) with a back item at the top,
 * instead of a flyout.
 *
 * @part root - The host element.
 * @part list - The menu list.
 * @part item - A menu item.
 * @part itemLink - The item button.
 * @part icon - The optional item icon.
 * @part label - The item label.
 * @part submenu - The submenu container.
 * @part separator - A separator item.
 * @part back - Mobile: the back item at the top of an opened submenu.
 */
@Component({
  tag: "any-menu",
  styleUrl: "menu.scss",
  shadow: true,
})
export class AnyMenu {
  private isUnstyled = false;
  private ignoreOutsideUntil = 0;

  @Element() element: HTMLElement;

  /**
   * Menu items. Items can contain nested `items` for submenus.
   */
  @Prop() items: MenuItem[] = [];

  /** Reads `items` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("items")
  protected itemsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /**
   * Root menu orientation; submenus always open vertically.
   */
  @Prop() orientation: "vertical" | "horizontal" = "vertical";

  /**
   * Inline style of the menu.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the menu.
   */
  @Prop() styleClass: string = null;

  /**
   * Accessible label for the menu.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Pass Through options for the menu sections.
   */
  @Prop() pt?: AnyMenuPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Mobile: accessible name of the back item that returns from an opened
   * submenu; the item shows the submenu's label.
   */
  @Prop() backLabel: string = "Back";

  /**
   * Desktop or mobile presentation: `mobile` shows touch-sized items and opens
   * submenus in place with a back item (drill-down) instead of flyouts, always
   * vertically; `desktop` keeps the flyouts and `auto` follows the viewport and
   * touch input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /** Direction of the last drill-down step, for the slide animation. */
  private drillDirection: "forward" | "back" | null = null;

  /**
   * Emitted when an item is selected.
   */
  @Event() aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  @State() openPath: number[] = [];

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    document.addEventListener("pointerdown", this.onDocumentPointerDown, true);
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    document.removeEventListener(
      "pointerdown",
      this.onDocumentPointerDown,
      true
    );
  }

  @Watch("items")
  itemsChanged() {
    this.openPath = [];
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Flyouts and the drill-down show the same path differently: start over. */
  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.openPath = [];
    this.drillDirection = null;
    this.resolvedDeviceMode = mode;
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Focuses the first enabled root item. */
  @Method()
  async setFocus(): Promise<void> {
    this.openPath = [];
    window.requestAnimationFrame(() => {
      const first = this.element.shadowRoot?.querySelector<HTMLElement>(
        '[data-menu-level="0"] > li > button.any-menu-item:not([disabled])'
      );
      first?.focus();
    });
  }

  /** Closes all open submenus (in mobile mode: returns to the root items). */
  @Method()
  async closeSubmenus(): Promise<void> {
    this.openPath = [];
    this.drillDirection = null;
  }

  private readonly onDocumentPointerDown = (event: PointerEvent) => {
    // the drill-down is not a flyout: a tap elsewhere keeps the opened level
    if (!this.openPath.length || this.isMobile) return;
    if (Date.now() < this.ignoreOutsideUntil) return;
    const path = event.composedPath();
    if (!path.includes(this.element)) {
      this.openPath = [];
    }
  };

  private isOpen(path: number[]) {
    return (
      this.openPath.length >= path.length &&
      path.every((value, index) => this.openPath[index] === value)
    );
  }

  private openSub(path: number[]) {
    if (this.openPath.join(".") !== path.join(".")) {
      this.ignoreOutsideUntil = Date.now() + 150;
      this.openPath = path;
      if (this.isMobile) {
        this.drillDirection = "forward";
        this.focusDrillLevel();
      } else {
        this.focusInsideSubmenu(path);
      }
    }
  }

  /** Mobile: returns from the opened submenu to its parent level. */
  private drillBack() {
    const from = this.openPath;
    if (!from.length) return;
    this.drillDirection = "back";
    this.openPath = from.slice(0, -1);
    this.focusPath(from);
  }

  /** Mobile: focuses the first item of the level that was just opened. */
  private focusDrillLevel() {
    window.requestAnimationFrame(() => {
      const list = this.element.shadowRoot?.querySelector<HTMLElement>(
        `ul[data-menu-level="${this.openPath.length}"]`
      );
      const buttons = Array.from(
        list?.querySelectorAll<HTMLButtonElement>("button.any-menu-item:not([disabled])") ?? []
      );
      (buttons.find((button) => !button.classList.contains("any-menu-back")) ?? buttons[0])?.focus();
    });
  }

  private focusInsideSubmenu(path: number[]) {
    window.requestAnimationFrame(() => {
      const button = this.element.shadowRoot?.querySelector<HTMLElement>(
        `li[data-item-path="${path.join(".")}"] > .any-menu-submenu button.any-menu-item:not([disabled])`
      );
      button?.focus();
    });
  }

  private focusPath(path: number[]) {
    window.requestAnimationFrame(() => {
      const button = this.element.shadowRoot?.querySelector<HTMLElement>(
        `button[data-menu-path="${path.join(".")}"]`
      );
      button?.focus();
    });
  }

  private selectItem(item: MenuItem, event: Event) {
    if (item.disabled) return;
    const detail: MenuItemCommandEvent = { originalEvent: event, item };
    try {
      item.command?.(detail);
    } finally {
      this.aOnItemSelect.emit(detail);
      this.openPath = [];
      this.drillDirection = null;
    }
  }

  private onKeyDown = (
    event: KeyboardEvent,
    level: number,
    path: number[]
  ) => {
    const list = event.currentTarget as HTMLElement;
    const buttons = Array.from(
      list.querySelectorAll<HTMLButtonElement>(
        ":scope > li > button.any-menu-item:not([disabled])"
      )
    );
    if (!buttons.length) return;
    const current = (this.element.shadowRoot?.activeElement ??
      document.activeElement) as HTMLElement;
    const index = buttons.indexOf(current as HTMLButtonElement);
    const focus = (next: number) => {
      const target = buttons[(next + buttons.length) % buttons.length];
      target?.focus();
    };

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focus(index < 0 ? 0 : index + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focus(index < 0 ? buttons.length - 1 : index - 1);
        break;
      case "Home":
        event.preventDefault();
        focus(0);
        break;
      case "End":
        event.preventDefault();
        focus(buttons.length - 1);
        break;
      case "ArrowRight": {
        const itemPath = current?.dataset.menuPath;
        if (itemPath) {
          event.preventDefault();
          const nextPath = itemPath.split(".").map(Number);
          const item = this.itemAt(nextPath);
          if (item && hasSubmenu(item)) this.openSub(nextPath);
        }
        break;
      }
      case "ArrowLeft":
        if (this.isMobile) {
          if (this.openPath.length) {
            event.preventDefault();
            this.drillBack();
          }
        } else if (level > 0) {
          event.preventDefault();
          this.openPath = path.slice(0, -1);
          this.focusPath(path.slice(0, -1));
        }
        break;
      case "Escape":
        if (this.isMobile) {
          // Escape steps back out of a submenu; at the root it is left to an
          // enclosing sheet or dialog
          if (this.openPath.length) {
            event.preventDefault();
            this.drillBack();
          }
          break;
        }
        event.preventDefault();
        this.openPath = [];
        this.element.shadowRoot
          ?.querySelector<HTMLElement>('[data-menu-level="0"]')
          ?.focus();
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        current?.click();
        break;
      default:
        break;
    }
  };

  private itemAt(path: number[]): MenuItem | undefined {
    let items: MenuItem[] | undefined = this.items;
    let item: MenuItem | undefined;
    for (const index of path) {
      if (!items) return undefined;
      item = visibleMenuItems(items)[index];
      items = item?.items;
    }
    return item;
  }

  /**
   * Renders one level of items. In mobile mode only the opened level is
   * rendered (`parent` is its submenu item, shown as the back item), so no
   * flyout opens: `isOpen()` is false for every item of the deepest level.
   */
  private renderItems(
    items: MenuItem[],
    path: number[],
    level: number,
    sections: any,
    parent?: MenuItem
  ) {
    const visible = visibleMenuItems(items);
    const orientation = this.isMobile ? "vertical" : this.orientation;
    const drill = this.isMobile && this.drillDirection;
    return (
      <ul
        {...sections.list.attrs}
        key={this.isMobile ? `drill-${path.join(".")}` : undefined}
        role="menu"
        part={classNames("list", sections.list.part)}
        aria-orientation={level === 0 ? orientation : "vertical"}
        aria-label={level === 0 ? this.ariaLabel : parent?.label}
        class={classNames(
          "any-menu-list",
          level === 0 && `any-menu-${orientation}`,
          drill && `any-menu-drill-${drill}`,
          sections.list.class
        )}
        style={sections.list.style}
        data-menu-level={level}
        tabindex={level === 0 || this.isMobile ? 0 : -1}
        onKeyDown={(event) => this.onKeyDown(event, level, path)}
      >
        {parent && (
          <li role="none" class="any-menu-item-wrapper any-menu-back-wrapper">
            <button
              {...sections.back.attrs}
              type="button"
              role="menuitem"
              part={classNames("back", sections.back.part)}
              class={classNames("any-menu-item", "any-menu-back", sections.back.class)}
              style={sections.back.style}
              aria-label={`${this.backLabel}: ${parent.label ?? ""}`}
              onClick={() => this.drillBack()}
            >
              <span class="any-menu-back-arrow" aria-hidden="true">
                ‹
              </span>
              <span class="any-menu-label">{parent.label}</span>
            </button>
          </li>
        )}
        {visible.map((item, index) => {
          const itemPath = [...path, index];
          if (isMenuSeparator(item)) {
            return (
              <li
                {...sections.separator.attrs}
                role="separator"
                part={classNames("separator", sections.separator.part)}
                class={classNames(
                  "any-menu-separator",
                  sections.separator.class
                )}
                style={sections.separator.style}
              />
            );
          }
          const nested = hasSubmenu(item);
          const open = this.isOpen(itemPath);
          return (
            <li
              {...sections.item.attrs}
              role="none"
              part={classNames("item", sections.item.part)}
              data-item-path={itemPath.join(".")}
              class={classNames(
                "any-menu-item-wrapper",
                sections.item.class
              )}
              style={sections.item.style}
            >
              <button
                {...sections.itemLink.attrs}
                type="button"
                role="menuitem"
                part={classNames("itemLink", sections.itemLink.part)}
                class={classNames(
                  "any-menu-item",
                  nested && "any-menu-item-has-submenu",
                  sections.itemLink.class
                )}
                style={sections.itemLink.style}
                disabled={item.disabled}
                aria-haspopup={nested ? "menu" : undefined}
                aria-expanded={nested ? String(open) : undefined}
                aria-disabled={item.disabled ? "true" : undefined}
                data-menu-path={itemPath.join(".")}
                onClick={(event) =>
                  nested
                    ? this.openSub(itemPath)
                    : this.selectItem(item, event)
                }
              >
                {item.icon && (
                  item.icon.startsWith("text:") ? (
                    <span
                      {...sections.icon.attrs}
                      part={classNames("icon", sections.icon.part)}
                      class={classNames(
                        "any-menu-icon",
                        "any-menu-icon-text",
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
                        "any-menu-icon",
                        isIconifyIcon(item.icon) ? null : item.icon,
                        sections.icon.class
                      )}
                      ref={(el) => renderIconify(el, item.icon)}
                      style={sections.icon.style}
                      aria-hidden="true"
                    />
                  )
                )}
                <span
                  {...sections.label.attrs}
                  part={classNames("label", sections.label.part)}
                  class={classNames("any-menu-label", sections.label.class)}
                  style={sections.label.style}
                >
                  {item.label}
                </span>
                {nested && (
                  <span class="any-menu-submenu-arrow" aria-hidden="true">
                    ›
                  </span>
                )}
              </button>
              {nested && open && (
                <div
                  {...sections.submenu.attrs}
                  part={classNames("submenu", sections.submenu.part)}
                  class={classNames(
                    "any-menu-submenu",
                    sections.submenu.class
                  )}
                  style={sections.submenu.style}
                >
                  {this.renderItems(item.items, itemPath, level + 1, sections)}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  /** Mobile: the opened level only, with a back item when it is a submenu. */
  private renderDrillLevel(sections: any) {
    const path = this.openPath;
    const parent = path.length ? this.itemAt(path) : undefined;
    if (!parent || !hasSubmenu(parent)) {
      // the root, or a path that no longer points at a submenu
      return this.renderItems(this.items, [], 0, sections);
    }
    return this.renderItems(parent.items, path, path.length, sections, parent);
  }

  private sections() {
    const ptContext = {
      props: this,
      state: { openPath: this.openPath, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    return {
      root: splitPT(getPT("menu", "root", this.pt, ptContext, globalPT)),
      list: splitPT(getPT("menu", "list", this.pt, ptContext, globalPT)),
      item: splitPT(getPT("menu", "item", this.pt, ptContext, globalPT)),
      itemLink: splitPT(
        getPT("menu", "itemLink", this.pt, ptContext, globalPT)
      ),
      icon: splitPT(getPT("menu", "icon", this.pt, ptContext, globalPT)),
      label: splitPT(getPT("menu", "label", this.pt, ptContext, globalPT)),
      submenu: splitPT(
        getPT("menu", "submenu", this.pt, ptContext, globalPT)
      ),
      separator: splitPT(
        getPT("menu", "separator", this.pt, ptContext, globalPT)
      ),
      back: splitPT(getPT("menu", "back", this.pt, ptContext, globalPT)),
    };
  }

  render() {
    const sections = this.sections();
    return (
      <Host
        {...sections.root.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", sections.root.part)}
        class={classNames(
          "any-menu-host",
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          sections.root.class
        )}
        style={mergeStyles(this.anyStyle, sections.root.style)}
      >
        {this.isMobile
          ? this.renderDrillLevel(sections)
          : this.renderItems(this.items, [], 0, sections)}
      </Host>
    );
  }
}
