import {
  Component,
  Element,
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
import type { AnySkeletonPassThroughOptions } from "./skeleton-pt";

/**
 * Skeleton is a placeholder shown while content loads.
 *
 * In mobile mode (`deviceMode`) a `text` line without its own `height` is as
 * tall as a line of the larger mobile text, so the placeholder matches the
 * content that replaces it.
 *
 * @part root - The skeleton host.
 * @part shape - The placeholder shape.
 */
@Component({ tag: "any-skeleton", styleUrl: "skeleton.scss", shadow: true })
export class Skeleton {
  @Element() element: HTMLElement;

  /** Width of the skeleton. */
  @Prop() width: string = "100%";
  /**
   * Height of the skeleton. Without one it is `1rem`, and a mobile `text`
   * line is `1.25rem`; a circle always uses `width`.
   */
  @Prop() height: string = null;
  /** Shape of the skeleton. */
  @Prop() shape: "rectangle" | "circle" | "text" = "rectangle";
  /** Animation style. */
  @Prop() animation: "pulse" | "wave" | "shimmer" | "none" = "shimmer";
  /** Respect the OS reduced-motion preference. */
  @Prop() respectReducedMotion: boolean = false;

  /** Border radius override. */
  @Prop() borderRadius: string = null;
  /** Inline style of the skeleton. */
  @Prop() anyStyle: any = null;
  /** Style class of the skeleton. */
  @Prop() styleClass: string = null;
  /** Pass Through options for the skeleton sections. */
  @Prop() pt?: AnySkeletonPassThroughOptions = null;
  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;
  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` sizes `text` lines for the larger mobile text,
   * `desktop` keeps the compact lines and `auto` follows the viewport and
   * touch input.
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

  render() {
    const globalPT = config.get("pt", {});
    const context = {
      props: this,
      state: { shape: this.shape, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const rootPT = splitPT(getPT("skeleton", "root", this.pt, context, globalPT));
    const shapePT = splitPT(getPT("skeleton", "shape", this.pt, context, globalPT));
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
        <div
          {...shapePT.attrs}
          part={classNames("shape", shapePT.part)}
          class={classNames(
            "any-skeleton",
            `any-skeleton-${this.shape}`,
            `any-skeleton-${this.animation}`,
            shapePT.class
          )}
          style={{
            width: this.width,
            height: this.shape === "circle" ? this.width : this.height ?? undefined,
            borderRadius: this.borderRadius,
            ...(shapePT.style as any),
          }}
        ></div>
      </Host>
    );
  }
}
