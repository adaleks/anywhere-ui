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
import type { AnySkeletonPassThroughOptions } from "./skeleton-pt";

@Component({ tag: "any-skeleton", styleUrl: "skeleton.scss", shadow: true })
export class Skeleton {
  @Element() element: HTMLElement;

  /** Width of the skeleton. */
  @Prop() width: string = "100%";
  /** Height of the skeleton. */
  @Prop() height: string = "1rem";
  /** Shape of the skeleton. */
  @Prop() shape: "rectangle" | "circle" | "text" = "rectangle";
  /** Animation style. */
  @Prop() animation: "pulse" | "wave" | "shimmer" | "none" = "shimmer";
  /** Respect the OS reduced-motion preference. */
  @Prop() respectReducedMotion: boolean = false;

  /** Border radius override. */
  @Prop() borderRadius: string = null;
  @Prop() anyStyle: any = null;
  @Prop() styleClass: string = null;
  @Prop() pt?: AnySkeletonPassThroughOptions = null;
  @Prop() unstyled?: boolean = undefined;
  @Prop() externalStyles?: AnywhereStyle[] = null;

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
    const context = { props: this, state: { shape: this.shape }, instance: this };
    const rootPT = splitPT(getPT("skeleton", "root", this.pt, context, globalPT));
    const shapePT = splitPT(getPT("skeleton", "shape", this.pt, context, globalPT));
    return (
      <Host
        {...rootPT.attrs}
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
            height: this.shape === "circle" ? this.width : this.height,
            borderRadius: this.borderRadius,
            ...(shapePT.style as any),
          }}
        ></div>
      </Host>
    );
  }
}
