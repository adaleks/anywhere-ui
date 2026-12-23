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
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyAccordionPassThroughOptions } from "./accordion-pt";

let panelIds = 0;

/**
 * A panel of `any-accordion`: a header button that toggles the panel and its
 * content. Without its own `pt`, `unstyled` or `deviceMode` it uses the
 * accordion's, and the accordion's `disabled` disables it too.
 *
 * @slot - The panel content.
 * @part root - The host element.
 * @part panel - The panel wrapper.
 * @part header - The header button.
 * @part title - The header title.
 * @part toggleIcon - The expand indicator.
 * @part content - The panel content.
 */
@Component({ tag: "any-accordion-panel", styleUrl: "accordion-panel.scss", shadow: true })
export class AccordionPanel {
  @Element() element: HTMLElement;

  /**
   * Title shown in the header button.
   */
  @Prop() header: string = "";

  /**
   * Disables the panel: its header cannot be focused or toggled.
   */
  @Prop() disabled: boolean = false;

  /**
   * Whether the panel is open. The accordion sets it from `activeIndex`.
   */
  @Prop({ mutable: true }) selected: boolean = false;

  /**
   * Inline style of the panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the panel sections. Falls back to the accordion's
   * `pt`.
   */
  @Prop() pt?: AnyAccordionPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the accordion's `unstyled`, then
   * the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation of the header (touch-sized in `mobile`).
   * Inherits the accordion's `deviceMode`, then the global `deviceMode`
   * config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Emitted when the header is activated; the accordion opens or closes the
   * panel.
   */
  @Event({ composed: true }) aOnToggle: EventEmitter<{ panel: HTMLElement }>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** The open content has finished growing: it may show overflowing children. */
  @State() private settled = false;

  // not `id`: in the custom elements build the instance is the host element,
  // so an `id` field would set the host's id attribute in the constructor
  private readonly panelId = `any-accordion-panel-${++panelIds}`;

  private appliedUnstyled?: boolean;

  private contentWrapper?: HTMLElement;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.settled = this.selected;
  }

  componentDidRender() {
    const unstyled = this.isUnstyled;
    if (unstyled !== this.appliedUnstyled) {
      this.appliedUnstyled = unstyled;
      applyShadowStyles(this.element, { unstyled, styles: this.externalStyles });
    }
  }

  @Watch("selected")
  selectedChanged() {
    this.settled = false;
    if (!this.selected) return;
    // without a transition (reduced motion, unstyled overrides) no transitionend comes
    window.requestAnimationFrame(() => {
      const wrapper = this.contentWrapper;
      const duration = wrapper ? parseFloat(getComputedStyle(wrapper).transitionDuration) : 0;
      if (!duration) this.settled = this.selected;
    });
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get accordion(): HTMLAnyAccordionElement | null {
    return this.element.closest("any-accordion");
  }

  private get isUnstyled(): boolean {
    return this.unstyled ?? this.accordion?.unstyled ?? config.getBoolean("unstyled", false);
  }

  private get isDisabled(): boolean {
    return this.disabled || !!this.accordion?.disabled;
  }

  private readonly onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === this.contentWrapper && event.propertyName === "grid-template-rows") {
      this.settled = this.selected;
    }
  };

  private section(name: string, state: Record<string, unknown>) {
    return splitPT(
      getPT(
        "accordion",
        name,
        // the accordion's root section styles its own host, not the panels
        name === "root" ? this.pt : this.pt ?? this.accordion?.pt ?? null,
        { props: this, state, instance: this },
        config.get("pt", {})
      )
    );
  }

  render() {
    const disabled = this.isDisabled;
    const state = { selected: this.selected, disabled, deviceMode: this.resolvedDeviceMode };
    const rootPT = this.section("root", state);
    const panelPT = this.section("panel", state);
    const headerPT = this.section("header", state);
    const titlePT = this.section("title", state);
    const iconPT = this.section("toggleIcon", state);
    const contentPT = this.section("content", state);
    const headerId = `${this.panelId}-header`;
    const contentId = `${this.panelId}-content`;
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", "any-component", this.isUnstyled && "any-unstyled", rootPT.class, this.styleClass)}
        style={mergeStyles(this.anyStyle, rootPT.style)}
        part={classNames("root", rootPT.part)}
      >
        <div
          {...panelPT.attrs}
          class={classNames(
            "any-accordion-panel",
            this.selected && "any-accordion-panel-open",
            this.selected && this.settled && "any-accordion-panel-settled",
            panelPT.class
          )}
          style={panelPT.style}
          part={classNames("panel", panelPT.part)}
        >
          <button
            {...headerPT.attrs}
            type="button"
            id={headerId}
            class={classNames("any-accordion-header", headerPT.class)}
            style={headerPT.style}
            part={classNames("header", headerPT.part)}
            aria-expanded={`${this.selected}`}
            aria-controls={contentId}
            disabled={disabled}
            onClick={() => {
              if (!this.isDisabled) this.aOnToggle.emit({ panel: this.element });
            }}
          >
            <span
              {...titlePT.attrs}
              class={classNames("any-accordion-title", titlePT.class)}
              style={titlePT.style}
              part={classNames("title", titlePT.part)}
            >
              {this.header}
            </span>
            <span
              {...iconPT.attrs}
              class={classNames("any-accordion-icon", iconPT.class)}
              style={iconPT.style}
              part={classNames("toggleIcon", iconPT.part)}
              aria-hidden="true"
            >
              {this.selected ? "−" : "+"}
            </span>
          </button>
          <div
            ref={(element) => (this.contentWrapper = element)}
            id={contentId}
            class="any-accordion-content-wrapper"
            role="region"
            aria-labelledby={headerId}
            inert={!this.selected}
            onTransitionEnd={this.onTransitionEnd}
          >
            <div class="any-accordion-content-clip">
              <div
                {...contentPT.attrs}
                class={classNames("any-accordion-content", contentPT.class)}
                style={contentPT.style}
                part={classNames("content", contentPT.part)}
              >
                <slot></slot>
              </div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
