import { Component, Host, h, Prop, Watch, Element } from "@stencil/core";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyBadgePassThroughOptions } from "./badge-pt";

/**
 * Badge is a small status indicator for another element.
 *
 * @part root - The badge host.
 * @part any-badge - The badge element.
 */
@Component({
  tag: "any-badge",
  styleUrl: "badge.scss",
  shadow: true,
})
export class AnyBadge {
  @Element() private element: HTMLElement;

  /** Style class of the badge element. */
  @Prop() styleClass: string = null;

  /** Inline style of the badge element. */
  @Prop() anyStyle: any = null;

  /** Size of the badge; omit it for the default size. */
  @Prop() size: "large" | "xlarge" = null;

  /** Color of the badge; omit it for the primary color. */
  @Prop() severity: "info" | "success" | "warning" | "danger" | "secondary" = null;

  /** Text of the badge, usually a count. A badge without a value renders as a dot. */
  @Prop() value: string = null;

  /**
   * Renders the badge as a small dot without text, even when it has a value,
   * for example an unread indicator. The value stays the accessible label.
   */
  @Prop() dot: boolean = false;

  /** Pass Through options of the badge sections. */
  @Prop() pt?: AnyBadgePassThroughOptions = null;

  /** Removes the component styles so they can be supplied from outside. */
  @Prop() unstyled?: boolean = undefined;

  /** Extra stylesheets applied inside the shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  private get isDot(): boolean {
    return this.dot || this.value == null || String(this.value) === "";
  }

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  containerClass() {
    return (
      "any-badge any-component" +
      (!this.isDot && String(this.value).length === 1 ? " any-badge-no-gutter" : "") +
      (this.isDot ? " any-badge-dot" : "") +
      (this.size === "large" ? " any-badge-lg" : "") +
      (this.size === "xlarge" ? " any-badge-xl" : "") +
      (this.severity === "info" ? " any-badge-info" : "") +
      (this.severity === "success" ? " any-badge-success" : "") +
      (this.severity === "warning" ? " any-badge-warning" : "") +
      (this.severity === "danger" ? " any-badge-danger" : "") +
      (this.severity === "secondary" ? " any-badge-secondary" : "") +
      (this.styleClass ? " " + this.styleClass : "")
    );
  }

  render() {
    const rootPT = splitPT(
      getPT(
        "badge",
        "root",
        this.pt,
        { props: this, state: { value: this.value, dot: this.isDot }, instance: this },
        config.get("pt", {})
      )
    );

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
        style={rootPT.style}
      >
        <span
          part="any-badge"
          class={this.containerClass()}
          style={this.anyStyle}
          role={this.isDot && this.value ? "img" : undefined}
          aria-label={this.isDot && this.value ? String(this.value) : undefined}
        >
          {this.isDot ? null : this.value}
        </span>
      </Host>
    );
  }
}
