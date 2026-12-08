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

  @Prop() styleClass: string = null;

  @Prop() anyStyle: any = null;

  @Prop() size: string = null;

  @Prop() severity: string = null;

  @Prop() value: string = null;

  @Prop() pt?: AnyBadgePassThroughOptions = null;

  @Prop() unstyled?: boolean = undefined;

  @Prop() externalStyles?: AnywhereStyle[] = null;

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
      (this.value != undefined && String(this.value).length === 1
        ? " any-badge-no-gutter"
        : "") +
      (!this.value ? " any-badge-dot" : "") +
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
        { props: this, state: { value: this.value }, instance: this },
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
        >
          {this.value}
        </span>
      </Host>
    );
  }
}
