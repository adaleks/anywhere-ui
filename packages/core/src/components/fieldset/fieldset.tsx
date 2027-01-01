import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { FilledSlots, emptySlots, filledSlots, observeSlots, slotsChanged } from "../../utils/slots";
import { CollapseController } from "../../utils/collapse";
import type { AnyFieldsetPassThroughOptions } from "./fieldset-pt";

const FIELDSET_SLOTS = ["legend"] as const;

let fieldsetIds = 0;

/**
 * Fieldset groups related content, usually form controls, under a legend: a
 * native `<fieldset>` (a `group` named by its `<legend>`) with the `legend`
 * prop or slot.
 *
 * With `toggleable` the legend is a button that collapses and expands the
 * content: `collapsed` is the state, `collapsedChange` reports a change the
 * user made (the legend or `toggle()`). The button has `aria-expanded` and
 * `aria-controls` like Accordion's headers and is named by the legend text;
 * collapsed content is `inert`. The collapse animates its height, and skips it
 * with reduced motion.
 *
 * The `<fieldset>` is in the shadow root, so it does not disable or validate
 * the controls slotted into it: set `disabled` on the controls themselves.
 *
 * In mobile mode (`deviceMode`) the legend button reaches the touch target
 * and the content has more room.
 *
 * @slot legend - The legend text; replaces the `legend` prop.
 * @slot - The content of the fieldset.
 * @part root - The native `<fieldset>` element.
 * @part legend - The native `<legend>` element.
 * @part toggleButton - The button in the legend that collapses and expands the fieldset.
 * @part toggleIcon - The chevron in the toggle button.
 * @part legendLabel - The legend text.
 * @part content - The content.
 */
@Component({ tag: "any-fieldset", styleUrl: "fieldset.scss", shadow: true })
export class AnyFieldset {
  @Element() element: HTMLElement;

  /** Legend of the fieldset as plain text. The `legend` slot replaces it. */
  @Prop() legend: string = null;

  /** Turns the legend into a button that collapses and expands the content. */
  @Prop() toggleable: boolean = false;

  /** Whether the content is collapsed (only with `toggleable`). */
  @Prop({ mutable: true }) collapsed: boolean = false;

  /** Inline style of the fieldset. */
  @Prop() anyStyle: any = null;

  /** Style class of the fieldset. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the fieldset sections. */
  @Prop() pt?: AnyFieldsetPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses a touch-sized legend button and more room,
   * `desktop` the compact fieldset and `auto` follows the viewport and touch
   * input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted with the new `collapsed` state when the user collapses or expands the fieldset. */
  @Event({ eventName: "collapsedChange" }) collapsedChange: EventEmitter<boolean>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  @State() private filled: FilledSlots<(typeof FIELDSET_SLOTS)[number]> = emptySlots(FIELDSET_SLOTS);

  /** The expanded content has finished growing: it may show overflowing children. */
  @State() private settled = true;

  // not `id`: in the custom elements build the instance is the host element
  private readonly fieldsetId = `any-fieldset-${++fieldsetIds}`;

  private slotObserver: MutationObserver = null;

  private contentWrapper?: HTMLElement;

  private readonly collapse = new CollapseController(
    () => this.contentWrapper,
    () => this.isCollapsed,
    (settled) => (this.settled = settled),
  );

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
   * Collapses an expanded fieldset or expands a collapsed one and emits
   * `collapsedChange`. Does nothing unless the fieldset is `toggleable`.
   */
  @Method()
  async toggle(): Promise<void> {
    if (!this.toggleable) return;
    this.collapsed = !this.collapsed;
    this.collapsedChange.emit(this.collapsed);
  }

  /** Collapsed only counts while the fieldset can be expanded again. */
  private get isCollapsed(): boolean {
    return this.toggleable && this.collapsed;
  }

  private readSlots = () => {
    const next = filledSlots(this.element, FIELDSET_SLOTS);
    if (slotsChanged(this.filled, next)) this.filled = next;
  };

  private readonly onToggleClick = () => {
    void this.toggle();
  };

  render() {
    const collapsed = this.isCollapsed;
    const hasLegend = this.filled.legend || !!this.legend;
    const state = { deviceMode: this.resolvedDeviceMode, collapsed, toggleable: this.toggleable };
    const context = { props: this, state, instance: this };
    const globalPT = config.get("pt", {});
    const section = (name: Exclude<keyof AnyFieldsetPassThroughOptions, number | symbol>) =>
      splitPT(getPT("fieldset", name, this.pt, context, globalPT));
    const rootPT = section("root");
    const legendPT = section("legend");
    const buttonPT = section("toggleButton");
    const iconPT = section("toggleIcon");
    const labelPT = section("legendLabel");
    const contentPT = section("content");
    const contentId = `${this.fieldsetId}-content`;
    const label = (
      <span
        {...labelPT.attrs}
        part={classNames("legendLabel", labelPT.part)}
        class={classNames("any-fieldset-legend-label", labelPT.class)}
        style={labelPT.style}
      >
        <slot name="legend">{this.legend}</slot>
      </span>
    );

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <fieldset
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-fieldset any-component",
            this.toggleable && "any-fieldset-toggleable",
            collapsed && "any-fieldset-collapsed",
            !collapsed && this.settled && "any-fieldset-settled",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
        >
          <legend
            {...legendPT.attrs}
            part={classNames("legend", legendPT.part)}
            class={classNames("any-fieldset-legend", legendPT.class)}
            style={legendPT.style}
            hidden={!hasLegend && !this.toggleable}
          >
            {this.toggleable ? (
              <button
                {...buttonPT.attrs}
                type="button"
                part={classNames("toggleButton", buttonPT.part)}
                class={classNames("any-fieldset-toggle", buttonPT.class)}
                style={buttonPT.style}
                aria-expanded={`${!collapsed}`}
                aria-controls={contentId}
                onClick={this.onToggleClick}
              >
                <span
                  {...iconPT.attrs}
                  part={classNames("toggleIcon", iconPT.part)}
                  class={classNames("any-fieldset-toggle-icon", iconPT.class)}
                  style={iconPT.style}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
                    <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                {label}
              </button>
            ) : (
              label
            )}
          </legend>
          <div
            ref={(element) => (this.contentWrapper = element)}
            id={contentId}
            class="any-fieldset-content-wrapper"
            inert={collapsed}
            onTransitionEnd={this.collapse.onTransitionEnd}
          >
            <div class="any-fieldset-content-clip">
              <div
                {...contentPT.attrs}
                part={classNames("content", contentPT.part)}
                class={classNames("any-fieldset-content", contentPT.class)}
                style={contentPT.style}
              >
                <slot></slot>
              </div>
            </div>
          </div>
        </fieldset>
      </Host>
    );
  }
}
