import { Component, Host, h, Element, Prop, Watch } from "@stencil/core";
import { DomHandler } from "../../utils/dom";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyRippleEffectPassThroughOptions } from "./ripple-effect-pt";

/**
 * RippleEffect adds an ink ripple to its parent element.
 *
 * @part root - The ripple host.
 * @part any-ink - The ripple ink element.
 * @part ink - The ripple ink element.
 */
@Component({
  tag: "any-ripple-effect",
  styleUrl: "ripple-effect.scss",
  shadow: true,
})
export class RippleEffect {
  private animationListener: any;

  private mouseDownListener: any;

  private focusListener: any;

  private blurListener: any;

  private clickListener: any;

  private useRippleEffect: boolean = true;

  @Element() element: HTMLElement;

  /**
   * Sets the type of ripple-effect:
   */
  @Prop() type: "bounded" | "unbounded" = "bounded";

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Pass Through options for the ripple sections.
   */
  @Prop() pt?: AnyRippleEffectPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
  }

  connectedCallback() {
    this.useRippleEffect = config.getBoolean("rippleEffect", true);
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (this.useRippleEffect) {
      this.create();
      this.mouseDownListener = this.onMouseDown.bind(this);
      this.element.parentNode.addEventListener(
        "mousedown",
        this.mouseDownListener
      );
    }
  }

  onMouseDown(event: MouseEvent) {
    let ink = this.element.shadowRoot.querySelector(".any-ink") as HTMLElement;
    if (!ink || getComputedStyle(ink, null).display === "none") {
      return;
    }
    DomHandler.removeClass(ink, "any-ink-active");
    if (!DomHandler.getHeight(ink) && !DomHandler.getWidth(ink)) {
      let d = Math.max(
        DomHandler.getOuterWidth(this.element.parentElement),
        DomHandler.getOuterHeight(this.element.parentElement)
      );
      ink.style.height = d + "px";
      ink.style.width = d + "px";
      this.element.style.height = d + "px";
      this.element.style.width = d + "px";
    }
    let offset = DomHandler.getOffset(this.element);
    if (this.type === "bounded") {
      let x =
        event.pageX -
        offset.left +
        document.body.scrollTop -
        DomHandler.getWidth(ink) / 2;
      let y =
        event.pageY -
        offset.top +
        document.body.scrollLeft -
        DomHandler.getHeight(ink) / 2;
      ink.style.top = y + "px";
      ink.style.left = x + "px";
    } else {
      ink.style.left = "0";
      ink.style.top = "0";
    }
    DomHandler.addClass(ink, "any-ink-active");
  }

  onAnimationEnd(event) {
    DomHandler.removeClass(event.currentTarget, "any-ink-active");
  }

  create() {
    let ink = this.element.shadowRoot.querySelector(".any-ink") as HTMLElement;
    this.element.parentElement.style.position = "relative";
    this.element.parentElement.style.overflow = "hidden";
    this.animationListener = this.onAnimationEnd.bind(this);
    ink.addEventListener("animationend", this.animationListener);
  }

  render() {
    const ptContext = {
      props: this,
      state: { type: this.type },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("ripple-effect", "root", this.pt, ptContext, globalPT)
    );
    const inkPT = splitPT(
      getPT("ripple-effect", "ink", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-ripple any-element",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
        style={mergeStyles(this.anyStyle, rootPT.style)}
      >
        <span
          {...inkPT.attrs}
          part={classNames("any-ink", "ink", inkPT.part)}
          class={classNames("any-ink", inkPT.class)}
          style={inkPT.style}
        ></span>
      </Host>
    );
  }
}
