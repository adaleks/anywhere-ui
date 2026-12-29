import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { TranslationKeys } from "../../utils/translation-keys";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AnyProgressSpinnerPassThroughOptions } from "./progress-spinner-pt";

/** Radius of the ring in the 48×48 view box. */
const RADIUS = 20;

/** A CSS time: `2s`, `1.5s`, `800ms`. */
const CSS_TIME = /^\d*\.?\d+m?s$/;

/**
 * ProgressSpinner is an indeterminate loading indicator: a rotating arc on a
 * faint ring, for work whose length is unknown. Use ProgressBar when the
 * progress can be measured.
 *
 * Its root is a `role="progressbar"` element with `aria-busy="true"`, named
 * by `ariaLabel` or the `loading` translation ("Loading"). Its size is
 * `--progressSpinnerSize` (2.5rem; set it on the element, in CSS or through
 * `anyStyle`) and its color `--progressSpinnerColor` (the primary color). Under `prefers-reduced-motion` the arc keeps its length and
 * turns slowly.
 *
 * In mobile mode (`deviceMode`) the spinner is larger.
 *
 * @part root - The spinner, the `progressbar` element.
 * @part svg - The rotating SVG.
 * @part track - The faint full ring behind the arc.
 * @part circle - The moving arc.
 */
@Component({ tag: "any-progress-spinner", styleUrl: "progress-spinner.scss", shadow: true })
export class AnyProgressSpinner {
  @Element() element: HTMLElement;

  /** Thickness of the ring in units of the spinner's 48×48 view box, from 0.5 to 20. */
  @Prop() strokeWidth: number = 4;

  /** Duration of one turn of the arc, a CSS time such as `2s` or `1500ms`. */
  @Prop() animationDuration: string = "2s";

  /** Accessible label of the spinner. Defaults to the `loading` translation ("Loading"). */
  @Prop() ariaLabel: string = null;

  /** Inline style of the spinner. */
  @Prop() anyStyle: any = null;

  /** Style class of the spinner. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the spinner sections. */
  @Prop() pt?: AnyProgressSpinnerPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses a larger spinner, `desktop` the compact one
   * and `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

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

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** A stroke that fits the view box: at least a hairline, at most the ring's radius. */
  private get stroke(): number {
    const width = Number(this.strokeWidth);
    return Number.isFinite(width) ? Math.min(RADIUS, Math.max(0.5, width)) : 4;
  }

  /** A valid CSS time, or the default. */
  private get duration(): string {
    const duration = String(this.animationDuration ?? "").trim();
    return CSS_TIME.test(duration) ? duration : "2s";
  }

  render() {
    const context = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("progress-spinner", "root", this.pt, context, globalPT));
    const svgPT = splitPT(getPT("progress-spinner", "svg", this.pt, context, globalPT));
    const trackPT = splitPT(getPT("progress-spinner", "track", this.pt, context, globalPT));
    const circlePT = splitPT(getPT("progress-spinner", "circle", this.pt, context, globalPT));
    const label = this.ariaLabel || config.get("translations", {})?.[TranslationKeys.LOADING] || "Loading";

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames("any-progress-spinner any-component", rootPT.class, this.styleClass)}
          style={mergeStyles({ "--progressSpinnerDuration": this.duration }, rootPT.style, this.anyStyle)}
          role="progressbar"
          aria-busy="true"
          aria-label={label}
        >
          <svg
            {...svgPT.attrs}
            part={classNames("svg", svgPT.part)}
            class={classNames("any-progress-spinner-svg", svgPT.class)}
            viewBox="0 0 48 48"
            aria-hidden="true"
            focusable="false"
          >
            <circle
              {...trackPT.attrs}
              part={classNames("track", trackPT.part)}
              class={classNames("any-progress-spinner-track", trackPT.class)}
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              stroke-width={this.stroke}
            ></circle>
            <circle
              {...circlePT.attrs}
              part={classNames("circle", circlePT.part)}
              class={classNames("any-progress-spinner-circle", circlePT.class)}
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              stroke-width={this.stroke}
              stroke-linecap="round"
            ></circle>
          </svg>
        </div>
      </Host>
    );
  }
}
