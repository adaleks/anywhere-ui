import { Component, Element, Host, Listen, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyAccordionPassThroughOptions } from "./accordion-pt";

@Component({ tag: "any-accordion", styleUrl: "accordion.scss", shadow: true })
export class Accordion {
  @Element() element: HTMLElement;
  @Prop() multiple: boolean = false;
  @Prop() collapsible: boolean = true;
  @Prop() disabled: boolean = false;
  @Prop({ mutable: true }) activeIndex: number = 0;
  @Prop() anyStyle: any = null;
  @Prop() styleClass: string = null;
  @Prop() pt?: AnyAccordionPassThroughOptions = null;
  @Prop() unstyled?: boolean = undefined;
  @Prop() externalStyles?: AnywhereStyle[] = null;

  @State() private panels: HTMLAnyAccordionPanelElement[] = [];
  private isUnstyled = false;

  componentWillLoad() { this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false); }
  componentDidLoad() {
    this.loadPanels();
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }
  @Watch("activeIndex") activeIndexChanged() { this.syncPanels(); }
  @Watch("unstyled") unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }
  @Listen("aOnToggle") handleToggle(event: CustomEvent<{ panel: HTMLElement }>) {
    if (this.disabled) return;
    const index = this.panels.indexOf(event.detail.panel as any);
    if (index < 0) return;
    const panel = this.panels[index];
    if (panel.disabled) return;
    if (this.multiple) {
      const next = panel.selected
        ? this.activeIndices().filter((item) => item !== index)
        : [...this.activeIndices(), index];
      this.activeIndex = next[0] ?? -1;
      this.panels.forEach((item, itemIndex) => (item.selected = next.includes(itemIndex)));
    } else if (panel.selected && this.collapsible) {
      panel.selected = false;
      this.activeIndex = -1;
    } else {
      this.activeIndex = index;
      this.syncPanels();
    }
  }
  private activeIndices(): number[] {
    return this.panels.map((panel, index) => (panel.selected ? index : -1)).filter((index) => index >= 0);
  }
  private loadPanels() {
    this.panels = Array.from(this.element.querySelectorAll("any-accordion-panel"));
    this.syncPanels();
  }
  private syncPanels() {
    this.panels.forEach((panel, index) => {
      panel.selected = this.multiple
        ? this.activeIndices().includes(index) || index === this.activeIndex
        : index === this.activeIndex;
    });
  }
  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(getPT("accordion", name, this.pt, { props: this, state, instance: this }, config.get("pt", {})));
  }
  render() {
    const rootPT = this.section("root");
    return (
      <Host
        {...rootPT.attrs}
        class={classNames("any-element", "any-component", this.isUnstyled && "any-unstyled", rootPT.class, this.styleClass)}
        style={rootPT.style || this.anyStyle}
        part={classNames("root", rootPT.part)}
      >
        <div class="any-accordion">
          <slot onSlotchange={() => this.loadPanels()}></slot>
        </div>
      </Host>
    );
  }
}
