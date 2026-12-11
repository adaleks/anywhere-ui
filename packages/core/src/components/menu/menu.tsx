import {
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
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  hasSubmenu,
  isMenuSeparator,
  visibleMenuItems,
} from "../../utils/menu-model";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyMenuPassThroughOptions } from "./menu-pt";

/**
 * Menu displays a vertical or horizontal list of commands and nested submenus.
 *
 * @part root - The host element.
 * @part list - The menu list.
 * @part item - A menu item.
 * @part itemLink - The item button.
 * @part icon - The optional item icon.
 * @part label - The item label.
 * @part submenu - The submenu container.
 * @part separator - A separator item.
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
   * Emitted when an item is selected.
   */
  @Event({ bubbles: false }) aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  @State() openPath: number[] = [];

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    document.addEventListener("pointerdown", this.onDocumentPointerDown, true);
  }

  disconnectedCallback() {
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
  async focusFirst(): Promise<void> {
    this.openPath = [];
    window.requestAnimationFrame(() => {
      const first = this.element.shadowRoot?.querySelector<HTMLElement>(
        '[data-menu-level="0"] > li > button.any-menu-item:not([disabled])'
      );
      first?.focus();
    });
  }

  /** Closes all open submenus. */
  @Method()
  async closeSubmenus(): Promise<void> {
    this.openPath = [];
  }

  private readonly onDocumentPointerDown = (event: PointerEvent) => {
    if (!this.openPath.length) return;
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
      this.focusInsideSubmenu(path);
    }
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
        if (level > 0) {
          event.preventDefault();
          this.openPath = path.slice(0, -1);
          this.focusPath(path.slice(0, -1));
        }
        break;
      case "Escape":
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

  private renderItems(
    items: MenuItem[],
    path: number[],
    level: number,
    sections: any
  ) {
    const visible = visibleMenuItems(items);
    return (
      <ul
        {...sections.list.attrs}
        role="menu"
        aria-orientation={level === 0 ? this.orientation : "vertical"}
        aria-label={level === 0 ? this.ariaLabel : undefined}
        class={classNames(
          "any-menu-list",
          level === 0 && `any-menu-${this.orientation}`,
          sections.list.class
        )}
        style={sections.list.style}
        data-menu-level={level}
        tabindex={level === 0 ? 0 : -1}
        onKeyDown={(event) => this.onKeyDown(event, level, path)}
      >
        {visible.map((item, index) => {
          const itemPath = [...path, index];
          if (isMenuSeparator(item)) {
            return (
              <li
                {...sections.separator.attrs}
                role="separator"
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
                      class={classNames(
                        "any-menu-icon",
                        item.icon?.includes(":") ? "iconify" : item.icon,
                        sections.icon.class
                      )}
                      data-icon={item.icon?.includes(":") ? item.icon : undefined}
                      style={sections.icon.style}
                      aria-hidden="true"
                    />
                  )
                )}
                <span
                  {...sections.label.attrs}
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

  private sections() {
    const ptContext = {
      props: this,
      state: { openPath: this.openPath },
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
    };
  }

  render() {
    const sections = this.sections();
    return (
      <Host
        {...sections.root.attrs}
        part={classNames("root", sections.root.part)}
        class={classNames(
          "any-menu-host",
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          sections.root.class
        )}
        style={mergeStyles(this.anyStyle, sections.root.style)}
      >
        {this.renderItems(this.items, [], 0, sections)}
      </Host>
    );
  }
}
