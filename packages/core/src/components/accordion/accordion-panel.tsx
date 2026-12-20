import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyAccordionPassThroughOptions } from "./accordion-pt";

@Component({ tag: "any-accordion-panel", styleUrl: "accordion-panel.scss", shadow: true })
export class AccordionPanel {
  @Element() element: HTMLElement;
  @Prop() header: string = "";
  @Prop() disabled: boolean = false;
  @Prop({ mutable: true }) selected: boolean = false;
  @Prop() anyStyle: any = null;
  @Prop() styleClass: string = null;
  @Prop() pt?: AnyAccordionPassThroughOptions = null;
  @Prop() unstyled?: boolean = undefined;
  @Prop() externalStyles?: AnywhereStyle[] = null;
  @Event({ composed: true }) aOnToggle: EventEmitter<{ panel: HTMLElement }>;

  @State() private isUnstyled = false;
  componentWillLoad() { this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false); }
  componentDidLoad() { applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles }); }
  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }
  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(getPT("accordion", name, this.pt, { props: this, state, instance: this }, config.get("pt", {})));
  }
  render() {
    const rootPT = this.section("root");
    const headerPT = this.section("header");
    const titlePT = this.section("title");
    const iconPT = this.section("toggleIcon");
    const contentPT = this.section("content");
    return (
      <Host
        {...rootPT.attrs}
        class={classNames("any-element", "any-component", this.isUnstyled && "any-unstyled", rootPT.class, this.styleClass)}
        style={rootPT.style || this.anyStyle}
        part={classNames("root", rootPT.part)}
      >
        <div class="any-accordion-panel" part="panel">
          <button
            type="button"
            class="any-accordion-header"
            part="header"
            aria-expanded={`${this.selected}`}
            disabled={this.disabled}
            onClick={() => this.aOnToggle.emit({ panel: this.element })}
          >
            <span class={classNames("any-accordion-title", titlePT.class)} part="title">{this.header}</span>
            <span class={classNames("any-accordion-icon", iconPT.class)} part="toggleIcon" aria-hidden="true">
              {this.selected ? "−" : "+"}
            </span>
          </button>
          <div class={classNames("any-accordion-content", contentPT.class)} part="content" hidden={!this.selected}>
            <slot></slot>
          </div>
        </div>
      </Host>
    );
  }
}
