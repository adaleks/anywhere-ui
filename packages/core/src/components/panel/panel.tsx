import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { FilledSlots, emptySlots, filledSlots, observeSlots, slotsChanged } from "../../utils/slots";
import { TranslationKeys } from "../../utils/translation-keys";
import { CollapseController } from "../../utils/collapse";
import type { AnyPanelPassThroughOptions } from "./panel-pt";

const PANEL_SLOTS = ["header", "icons", "footer"] as const;

let panelIds = 0;

/**
 * Panel is a container with a header: a title (the `header` prop or slot),
 * actions in the `icons` slot, the content and an optional footer.
 *
 * With `toggleable` a button at the end of the header collapses and expands
 * the content and the footer: `collapsed` is the state, `collapsedChange`
 * reports a change the user made (the button or `toggle()`). The button has
 * `aria-expanded` and `aria-controls` like Accordion's headers, is named by the
 * title, and the content is a `region` named by the title; collapsed content is
 * `inert`. The collapse animates its height, and skips it with reduced motion.
 * `disabled` locks the toggle: the button cannot be focused or activated and
 * `toggle()` does nothing, while the content stays usable.
 *
 * In mobile mode (`deviceMode`) the header is roomier and the toggle button
 * reaches the touch target.
 *
 * @slot header - The title; replaces the `header` prop.
 * @slot icons - Actions in the header, before the toggle button.
 * @slot - The content of the panel.
 * @slot footer - The footer, collapsed with the content.
 * @part root - The panel element.
 * @part header - The header with the title, the icons and the toggle button.
 * @part title - The title.
 * @part icons - The header actions (the `icons` slot).
 * @part toggleButton - The button that collapses and expands the panel.
 * @part toggleIcon - The chevron in the toggle button.
 * @part content - The content.
 * @part footer - The footer.
 */
@Component({ tag: "any-panel", styleUrl: "panel.scss", shadow: true })
export class AnyPanel {
  @Element() element: HTMLElement;

  /** Title of the panel as plain text. The `header` slot replaces it. */
  @Prop() header: string = null;

  /** Shows a button in the header that collapses and expands the content. */
  @Prop() toggleable: boolean = false;

  /** Whether the content is collapsed (only with `toggleable`). */
  @Prop({ mutable: true }) collapsed: boolean = false;

  /**
   * Locks the toggle: the button cannot be focused or activated and `toggle()`
   * does nothing. The content stays usable.
   */
  @Prop() disabled: boolean = false;

  /**
   * Accessible name of the toggle button when the panel has no title.
   * Defaults to the `toggle` translation.
   */
  @Prop() toggleAriaLabel: string = null;

  /** Inline style of the panel. */
  @Prop() anyStyle: any = null;

  /** Style class of the panel. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the panel sections. */
  @Prop() pt?: AnyPanelPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses a roomier header and a touch-sized toggle
   * button, `desktop` the compact panel and `auto` follows the viewport and
   * touch input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted with the new `collapsed` state when the user collapses or expands the panel. */
  @Event({ eventName: "collapsedChange" }) collapsedChange: EventEmitter<boolean>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  @State() private filled: FilledSlots<(typeof PANEL_SLOTS)[number]> = emptySlots(PANEL_SLOTS);

  /** The expanded content has finished growing: it may show overflowing children. */
  @State() private settled = true;

  // not `id`: in the custom elements build the instance is the host element
  private readonly panelId = `any-panel-${++panelIds}`;

  private slotObserver: MutationObserver = null;

  private readonly collapse = new CollapseController(
    () => this.contentWrapper,
    () => this.isCollapsed,
    (settled) => (this.settled = settled),
  );

  private contentWrapper?: HTMLElement;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
    this.slotObserver = observeSlots(this.element, this.readSlots);
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.slotObserver?.disconnect();
    this.slotObserver = null;
    this.collapse.cancel();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.readSlots();
    this.settled = !this.isCollapsed;
  }

  componentDidLoad() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("collapsed")
  @Watch("toggleable")
  collapsedChanged() {
    this.collapse.changed();
  }

  /**
   * Collapses an expanded panel or expands a collapsed one and emits
   * `collapsedChange`. Does nothing unless the panel is `toggleable`, or while
   * it is `disabled`.
   */
  @Method()
  async toggle(): Promise<void> {
    if (!this.toggleable || this.disabled) return;
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }

  /** Collapsed only counts while the panel can be expanded again. */
  private get isCollapsed(): boolean {
    return this.toggleable && this.collapsed;
  }

  private readSlots = () => {
    const next = filledSlots(this.element, PANEL_SLOTS);
    if (slotsChanged(this.filled, next)) this.filled = next;
  };

  private readonly onToggleClick = () => {
    void this.toggle();
  };

  render() {
    const collapsed = this.isCollapsed;
    const filled = this.filled;
    const hasTitle = filled.header || !!this.header;
    const state = {
      deviceMode: this.resolvedDeviceMode,
      collapsed,
      toggleable: this.toggleable,
      disabled: this.disabled,
    };
    const context = { props: this, state, instance: this };
    const globalPT = config.get("pt", {});
    const section = (name: Exclude<keyof AnyPanelPassThroughOptions, number | symbol>) =>
      splitPT(getPT("panel", name, this.pt, context, globalPT));
    const rootPT = section("root");
    const headerPT = section("header");
    const titlePT = section("title");
    const iconsPT = section("icons");
    const buttonPT = section("toggleButton");
    const iconPT = section("toggleIcon");
    const contentPT = section("content");
    const footerPT = section("footer");
    const titleId = `${this.panelId}-title`;
    const contentId = `${this.panelId}-content`;
    const toggleLabel = hasTitle
      ? undefined
      : this.toggleAriaLabel || config.get("translations", {})?.[TranslationKeys.TOGGLE] || "Toggle";

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-panel any-component",
            this.toggleable && "any-panel-toggleable",
            collapsed && "any-panel-collapsed",
            !collapsed && this.settled && "any-panel-settled",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
        >
          <div
            {...headerPT.attrs}
            part={classNames("header", headerPT.part)}
            class={classNames("any-panel-header", headerPT.class)}
            style={headerPT.style}
            hidden={!hasTitle && !filled.icons && !this.toggleable}
          >
            <div
              {...titlePT.attrs}
              id={titleId}
              part={classNames("title", titlePT.part)}
              class={classNames("any-panel-title", titlePT.class)}
              style={titlePT.style}
            >
              <slot name="header">{this.header}</slot>
            </div>
            <div
              {...iconsPT.attrs}
              part={classNames("icons", iconsPT.part)}
              class={classNames("any-panel-icons", iconsPT.class)}
              style={iconsPT.style}
              hidden={!filled.icons}
            >
              <slot name="icons"></slot>
            </div>
            {this.toggleable && (
              <button
                {...buttonPT.attrs}
                type="button"
                part={classNames("toggleButton", buttonPT.part)}
                class={classNames("any-panel-toggle", buttonPT.class)}
                style={buttonPT.style}
                aria-expanded={`${!collapsed}`}
                aria-controls={contentId}
                aria-labelledby={hasTitle ? titleId : undefined}
                aria-label={toggleLabel}
                disabled={this.disabled}
                onClick={this.onToggleClick}
              >
                <span
                  {...iconPT.attrs}
                  part={classNames("toggleIcon", iconPT.part)}
                  class={classNames("any-panel-toggle-icon", iconPT.class)}
                  style={iconPT.style}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
                    <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </button>
            )}
          </div>
          <div
            ref={(element) => (this.contentWrapper = element)}
            id={contentId}
            class="any-panel-content-wrapper"
            role={this.toggleable && hasTitle ? "region" : undefined}
            aria-labelledby={this.toggleable && hasTitle ? titleId : undefined}
            inert={collapsed}
            onTransitionEnd={this.collapse.onTransitionEnd}
          >
            <div class="any-panel-content-clip">
              <div
                {...contentPT.attrs}
                part={classNames("content", contentPT.part)}
                class={classNames("any-panel-content", contentPT.class)}
                style={contentPT.style}
                hidden={!filled.default}
              >
                <slot></slot>
              </div>
              <div
                {...footerPT.attrs}
                part={classNames("footer", footerPT.part)}
                class={classNames("any-panel-footer", footerPT.class)}
                style={footerPT.style}
                hidden={!filled.footer}
              >
                <slot name="footer"></slot>
              </div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
