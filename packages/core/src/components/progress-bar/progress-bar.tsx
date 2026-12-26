import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyProgressBarPassThroughOptions } from "./progress-bar-pt";

/**
 * ProgressBar shows the progress of a task, determinate or indeterminate.
 *
 * In mobile mode (`deviceMode`) the track is thicker and the label and value
 * use the larger mobile text.
 *
 * @part root - The progress bar host.
 * @part track - The track.
 * @part value - The filled part of the track.
 */
@Component({ tag: "any-progress-bar", styleUrl: "progress-bar.scss", shadow: true })
export class ProgressBar {
  @Element() element: HTMLElement;

  /** Current value. */
  @Prop() value: number = 0;
  /** Maximum value. */
  @Prop() max: number = 100;
  /** Determinate or indeterminate. */
  @Prop() mode: "determinate" | "indeterminate" = "determinate";
  /** Shows the numeric value. */
  @Prop() showValue: boolean = true;
  /** Optional label above the bar. */
  @Prop() label: string = null;
  /** Unit suffix. */
  @Prop() unit: string = "%";
  /** Respect the OS reduced-motion preference. */
  @Prop() respectReducedMotion: boolean = false;

  /** Adds diagonal stripes to the fill. */
  @Prop() striped: boolean = false;
  /** Animates the stripes. */
  @Prop() animated: boolean = false;
  /** Inline style of the progress bar. */
  @Prop() anyStyle: any = null;
  /** Style class of the progress bar. */
  @Prop() styleClass: string = null;
  /** Pass Through options for the progress bar sections. */
  @Prop() pt?: AnyProgressBarPassThroughOptions = null;
  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;
  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses a thicker track and larger text, `desktop`
   * the compact bar and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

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

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @State() private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private percent(): number {
    if (!this.max) return 0;
    return Math.min(100, Math.max(0, (this.value / this.max) * 100));
  }

  render() {
    const globalPT = config.get("pt", {});
    const context = {
      props: this,
      state: {
        value: this.value,
        max: this.max,
        mode: this.mode,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const rootPT = splitPT(getPT("progress-bar", "root", this.pt, context, globalPT));
    const trackPT = splitPT(getPT("progress-bar", "track", this.pt, context, globalPT));
    const valuePT = splitPT(getPT("progress-bar", "value", this.pt, context, globalPT));
    const labelPT = splitPT(getPT("progress-bar", "label", this.pt, context, globalPT));
    const percent = this.percent();
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.isUnstyled && "any-unstyled",
          this.respectReducedMotion && "any-respect-motion",
          rootPT.class,
          this.styleClass
        )}
        style={mergeStyles(rootPT.style, this.anyStyle)}
      >
        {(this.label || (this.showValue && this.mode === "determinate")) && (
          <div class="any-progress-header">
            <span {...labelPT.attrs} class={classNames("any-progress-label", labelPT.class)}>
              {this.label}
            </span>
            {this.showValue && this.mode === "determinate" && (
              <span class="any-progress-value-text">
                {Math.round(percent)}
                {this.unit}
              </span>
            )}
          </div>
        )}
        <div
          {...trackPT.attrs}
          part={classNames("track", trackPT.part)}
          class={classNames(
            "any-progress-track",
            `any-progress-${this.mode}`,
            this.striped && "any-progress-striped",
            this.animated && "any-progress-animated",
            trackPT.class
          )}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={this.max}
          aria-valuenow={this.mode === "determinate" ? this.value : undefined}
          aria-label={this.label || "Progress"}
        >
          <div
            {...valuePT.attrs}
            part={classNames("value", valuePT.part)}
            class={classNames("any-progress-value", valuePT.class)}
            style={this.mode === "determinate" ? { width: `${percent}%` } : undefined}
          ></div>
        </div>
      </Host>
    );
  }
}
