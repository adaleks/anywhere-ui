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
import { OverlayController } from "../../utils/overlay";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyContextMenuPassThroughOptions } from "./contextmenu-pt";

/**
 * ContextMenu opens a menu at the pointer position, usually on right click.
 *
 * @slot - The trigger area.
 *
 * @part root - The host element.
 * @part panel - The overlay panel.
 */
@Component({
  tag: "any-contextmenu",
  styleUrl: "contextmenu.scss",
  shadow: true,
})
export class AnyContextMenu {
  private overlay?: OverlayController;
  private panelElement?: HTMLElement;
  private menuElement?: any;
  private trigger?: HTMLElement;
  private isUnstyled = false;

  @Element() element: HTMLElement;

  /**
   * Menu items.
   */
  @Prop() items: MenuItem[] = [];

  /**
   * Optional external trigger. Defaults to the host element.
   */
  @Prop() target: HTMLElement = null;

  /**
   * Disables the context menu.
   */
  @Prop() disabled: boolean = false;

  /**
   * Inline style of the panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the context menu sections.
   */
  @Prop() pt?: AnyContextMenuPassThroughOptions = null;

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

  /**
   * Emitted after the context menu becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted after the context menu becomes hidden.
   */
  @Event() aOnHide: EventEmitter<void>;

  @State() visible: boolean = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.trigger = this.target ?? this.element;
    if (this.panelElement) {
      this.overlay = new OverlayController({
        panel: this.panelElement,
        portal: false,
        autoFocus: true,
        focusTrap: false,
        scrollLock: false,
        dismissOnEscape: true,
        dismissOnOutsideClick: true,
        onOpen: () => {
          this.visible = true;
          this.aOnShow.emit();
        },
        onClose: () => {
          this.visible = false;
          this.aOnHide.emit();
        },
      });
    }
    this.bindTrigger();
    this.menuElement?.addEventListener("aOnItemSelect", this.onItemSelect);
  }

  disconnectedCallback() {
    this.unbindTrigger();
    this.menuElement?.removeEventListener("aOnItemSelect", this.onItemSelect);
    this.overlay?.destroy();
  }

  @Watch("disabled")
  disabledChanged(disabled: boolean) {
    if (disabled) this.overlay?.close();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /**
   * Opens the menu at viewport coordinates.
   */
  @Method()
  async openAt(x: number, y: number): Promise<void> {
    if (this.disabled) return;
    this.overlay?.open();
    window.requestAnimationFrame(() => this.positionAt(x, y));
  }

  /** Closes the context menu. */
  @Method()
  async close(): Promise<void> {
    this.overlay?.close();
  }

  private readonly onItemSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.stopPropagation();
    this.aOnItemSelect.emit(event.detail);
    this.overlay?.close();
  };

  private readonly onContextMenu = (event: MouseEvent) => {
    if (this.disabled) return;
    if (this.panelElement?.contains(event.target as Node)) return;
    event.preventDefault();
    this.openAt(event.clientX, event.clientY);
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    if (event.key === "F10" && event.shiftKey) {
      const rect = this.trigger?.getBoundingClientRect();
      if (!rect) return;
      event.preventDefault();
      this.openAt(rect.left, rect.bottom);
    }
  };

  private bindTrigger() {
    if (!this.trigger) return;
    this.trigger.addEventListener("contextmenu", this.onContextMenu);
    this.trigger.addEventListener("keydown", this.onKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.trigger.removeEventListener("contextmenu", this.onContextMenu);
    this.trigger.removeEventListener("keydown", this.onKeyDown);
    this.trigger = undefined;
  }

  private positionAt(x: number, y: number) {
    if (!this.panelElement) return;
    const rect = this.panelElement.getBoundingClientRect();
    const padding = 8;
    const left = Math.max(
      padding,
      Math.min(x, window.innerWidth - rect.width - padding)
    );
    const top = Math.max(
      padding,
      Math.min(y, window.innerHeight - rect.height - padding)
    );
    this.panelElement.style.left = `${left}px`;
    this.panelElement.style.top = `${top}px`;
    this.menuElement?.focusFirst?.();
  }

  render() {
    const ptContext = {
      props: this,
      state: { visible: this.visible },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("contextmenu", "root", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("contextmenu", "panel", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-contextmenu-host",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <slot />
        <div
          {...panelPT.attrs}
          ref={(element) => (this.panelElement = element)}
          part={classNames("panel", panelPT.part)}
          class={classNames(
            "any-contextmenu-panel",
            this.styleClass,
            panelPT.class
          )}
          style={mergeStyles(this.anyStyle, panelPT.style)}
          hidden={!this.visible}
        >
          <any-menu
            ref={(element) => (this.menuElement = element)}
            items={this.items}
            unstyled={this.isUnstyled}
          />
        </div>
      </Host>
    );
  }
}
