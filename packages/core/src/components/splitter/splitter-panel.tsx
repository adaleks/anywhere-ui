import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { TranslationKeys } from "../../utils/translation-keys";
import { SplitterPlacement, startPlacement } from "./splitter-layout";
import type { AnySplitterPassThroughOptions } from "./splitter-pt";

/**
 * A panel of `any-splitter`: its content, which scrolls when it is larger than
 * the panel, and the gutter to the next panel. Without its own `pt`,
 * `unstyled` or `deviceMode` it uses the splitter's.
 *
 * @slot - The panel content.
 * @part panel - The content area.
 * @part gutter - The gutter after the panel (`role="separator"`); the last panel has none.
 * @part gutterHandle - The handle in the middle of the gutter.
 */
@Component({ tag: "any-splitter-panel", styleUrl: "splitter-panel.scss", shadow: true })
export class AnySplitterPanel {
  @Element() element: HTMLElement;

  /**
   * Start size in percent. Panels without one share the room the others
   * leave. Resizing does not change it; setting a new size applies it.
   */
  @Prop() size: number = null;

  /** The smallest size in percent a gutter can give the panel. */
  @Prop() minSize: number = 0;

  /**
   * Accessible name of the gutter after the panel, such as "Resize the file
   * list". Defaults to the `resizePanel` translation with the panel's position.
   */
  @Prop() gutterAriaLabel: string = null;

  /** Inline style of the content area. */
  @Prop() anyStyle: any = null;

  /** Style class of the content area. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the panel sections. Falls back to the splitter's `pt`. */
  @Prop() pt?: AnySplitterPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the splitter's `unstyled`, then
   * the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation of the gutter and the components inside.
   * Inherits the splitter's `deviceMode`, then the global `deviceMode` config;
   * the splitter's mode decides whether the panels are stacked.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Set by the splitter: the panel's size, limits and place.
   * @internal
   */
  @Prop() placement?: SplitterPlacement;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private appliedUnstyled?: boolean;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("size")
  @Watch("minSize")
  sizeChanged() {
    this.placement?.changed?.();
  }

  @Watch("externalStyles")
  externalStylesChanged() {
    this.appliedUnstyled = undefined;
  }

  componentDidRender() {
    const unstyled = this.isUnstyled;
    if (unstyled === this.appliedUnstyled) return;
    this.appliedUnstyled = unstyled;
    applyShadowStyles(this.element, { unstyled, styles: this.externalStyles });
  }

  private get current(): SplitterPlacement {
    return this.placement ?? startPlacement(this.element);
  }

  private get isUnstyled(): boolean {
    return this.unstyled ?? this.current.unstyled ?? config.getBoolean("unstyled", false);
  }

  private gutterLabel(): string {
    if (this.gutterAriaLabel) return this.gutterAriaLabel;
    const text = config.get("translations", {})?.[TranslationKeys.RESIZE_PANEL] ?? "";
    const panels = Array.from(this.element.parentElement?.children ?? []).filter(
      (child) => child.tagName === this.element.tagName,
    );
    return text.replace("{0}", `${panels.indexOf(this.element) + 1}`);
  }

  render() {
    const placement = this.current;
    const { size, min, max, last, layout, stacked, thickness, disabled, active } = placement;
    const vertical = layout === "vertical";
    const hasGutter = !last && !stacked;
    const state = { size, last, layout, stacked, disabled, active, deviceMode: this.resolvedDeviceMode };
    const pt = this.pt ?? placement.pt;
    const section = (name: "panel" | "gutter" | "gutterHandle") =>
      splitPT(getPT("splitter", name, pt, { props: this, state, instance: this }, config.get("pt", {})));
    const panelPT = section("panel");
    const gutterPT = section("gutter");
    const handlePT = section("gutterHandle");

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames(
          "any-element",
          vertical && "any-splitter-panel-vertical",
          stacked && "any-splitter-panel-stacked",
          this.isUnstyled && "any-unstyled",
        )}
        // the gutter is part of the panel: the flex basis keeps it out of the percentages
        style={stacked ? {} : { flexGrow: `${size}`, flexBasis: hasGutter ? `${thickness}px` : "0px" }}
      >
        <div
          {...panelPT.attrs}
          id="content"
          part={classNames("panel", panelPT.part)}
          class={classNames(
            "any-splitter-content any-component",
            stacked && !last && "any-splitter-content-divided",
            panelPT.class,
            this.styleClass,
          )}
          style={mergeStyles(panelPT.style, this.anyStyle)}
        >
          <slot></slot>
        </div>
        {hasGutter && (
          <div
            {...gutterPT.attrs}
            role="separator"
            tabindex={disabled ? undefined : 0}
            aria-label={this.gutterLabel() || undefined}
            aria-controls="content"
            aria-orientation={vertical ? "horizontal" : "vertical"}
            aria-valuenow={Math.round(size)}
            aria-valuemin={Math.round(min)}
            aria-valuemax={Math.round(max)}
            aria-valuetext={`${Math.round(size)}%`}
            aria-disabled={disabled ? "true" : undefined}
            part={classNames("gutter", gutterPT.part)}
            class={classNames(
              "any-splitter-gutter",
              vertical && "any-splitter-gutter-vertical",
              disabled && "any-splitter-gutter-disabled",
              active && "any-splitter-gutter-active",
              gutterPT.class,
            )}
            style={mergeStyles(gutterPT.style, { "flex-basis": `${thickness}px` })}
          >
            <span
              {...handlePT.attrs}
              part={classNames("gutterHandle", handlePT.part)}
              class={classNames("any-splitter-handle", handlePT.class)}
              style={handlePT.style}
              aria-hidden="true"
            ></span>
          </div>
        )}
      </Host>
    );
  }
}
