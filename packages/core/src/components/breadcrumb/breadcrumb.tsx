import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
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
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyBreadcrumbPassThroughOptions } from "./breadcrumb-pt";

/**
 * Breadcrumb displays the current page location in a hierarchy.
 *
 * @part root - The host element.
 * @part list - The ordered list.
 * @part item - An item wrapper.
 * @part link - The item link.
 * @part separator - The separator.
 * @part icon - The optional icon.
 * @part label - The label.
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
   * Emitted when an item is selected.
   */
  @Event() aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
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

  render() {
    const ptContext = {
      props: this,
      state: {},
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
    };
    const items = this.items.filter((item) => item && item.visible !== false);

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
                        item.icon?.includes(":") ? "iconify" : item.icon,
                        sections.icon.class
                      )}
                      data-icon={item.icon?.includes(":") ? item.icon : undefined}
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
              return (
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
            })}
          </ol>
        </nav>
      </Host>
    );
  }
}
