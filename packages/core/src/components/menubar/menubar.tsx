import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  h,
} from "@stencil/core";
import type { AnywhereStyle } from "../../utils/styles";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyMenubarPassThroughOptions } from "./menubar-pt";

/**
 * Menubar is a horizontal menu with nested submenus.
 *
 * @part root - The host element.
 */
@Component({
  tag: "any-menubar",
  styleUrl: "menubar.scss",
  shadow: true,
})
export class AnyMenubar {
  private menuElement?: any;
  private readonly onItemSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.stopPropagation();
    this.aOnItemSelect.emit(event.detail);
  };

  @Element() element: HTMLElement;

  /**
   * Menu items. Items can contain nested `items` for submenus.
   */
  @Prop() items: MenuItem[] = [];

  /**
   * Inline style of the menu.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the menu.
   */
  @Prop() styleClass: string = null;

  /**
   * Accessible label for the menubar.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Pass Through options forwarded to the menu sections.
   */
  @Prop() pt?: AnyMenubarPassThroughOptions = null;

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

  componentDidLoad() {
    this.menuElement?.addEventListener("aOnItemSelect", this.onItemSelect);
  }

  disconnectedCallback() {
    this.menuElement?.removeEventListener("aOnItemSelect", this.onItemSelect);
  }

  render() {
    return (
      <Host class="any-menubar-host">
        <any-menu
          ref={(element) => (this.menuElement = element)}
          items={this.items}
          orientation="horizontal"
          anyStyle={this.anyStyle}
          styleClass={this.styleClass}
          ariaLabel={this.ariaLabel}
          pt={this.pt}
          unstyled={this.unstyled}
          externalStyles={this.externalStyles}
        />
      </Host>
    );
  }
}
