import { Build, Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AnyCardPassThroughOptions } from "./card-pt";

/** The named slots of the card, plus `default` for the content. */
type CardSlot = "header" | "title" | "subtitle" | "default" | "footer";

/** Which slots have content in the light DOM (a text node counts only when it is not blank). */
const slotsOf = (host: HTMLElement): Record<CardSlot, boolean> => {
  const filled: Record<CardSlot, boolean> = {
    header: false,
    title: false,
    subtitle: false,
    default: false,
    footer: false,
  };
  Array.from(host.childNodes).forEach((node) => {
    if (node.nodeType === 3 /* text */) {
      if (node.textContent.trim()) filled.default = true;
      return;
    }
    if (node.nodeType !== 1 /* element */) return;
    const slot = (node as Element).getAttribute("slot");
    if (!slot) filled.default = true;
    else if (slot in filled && slot !== "default") filled[slot as CardSlot] = true;
  });
  return filled;
};

/**
 * Card is a content container: an optional media area on top (the `header`
 * slot, such as an image), then a body with a title and a subtitle, the
 * content and a footer for actions.
 *
 * The title and the subtitle come from the `header` and `subtitle` props as
 * plain text, or from the `title` and `subtitle` slots, which win over the
 * props. A section without content is not shown, so a card with only content
 * is a padded panel. Card adds no roles: slot a heading (`<h3 slot="title">`)
 * to put the title in the page's outline, and the content keeps its own
 * focus order and keyboard behavior.
 *
 * The look follows the tokens: `--cardBg`, `--cardColor`, `--cardTitleColor`,
 * `--cardSubtitleColor`, `--cardBorder`, `--cardRadius`, `--cardShadow` and
 * `--cardPadding`. In mobile mode (`deviceMode`) the card
 * keeps more of a narrow screen for its content (`--cardPadding` is 1rem) and
 * its text follows the larger mobile font size.
 *
 * @slot header - Media shown above the body, edge to edge, such as an image.
 * @slot title - The title; replaces the `header` prop.
 * @slot subtitle - The subtitle; replaces the `subtitle` prop.
 * @slot - The content of the card.
 * @slot footer - The footer, such as buttons.
 * @part root - The card element.
 * @part header - The media area above the body (the `header` slot).
 * @part body - The padded area that holds the caption, the content and the footer.
 * @part caption - The title and the subtitle.
 * @part title - The title.
 * @part subtitle - The subtitle.
 * @part content - The main content (the default slot).
 * @part footer - The footer (the `footer` slot).
 */
@Component({ tag: "any-card", styleUrl: "card.scss", shadow: true })
export class AnyCard {
  @Element() element: HTMLElement;

  /** Title of the card as plain text. The `title` slot replaces it. */
  @Prop() header: string = null;

  /** Subtitle of the card as plain text, shown under the title. The `subtitle` slot replaces it. */
  @Prop() subtitle: string = null;

  /** Inline style of the card. */
  @Prop() anyStyle: any = null;

  /** Style class of the card. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the card sections. */
  @Prop() pt?: AnyCardPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` gives the content more of a narrow screen (less
   * padding) and uses the mobile text size, `desktop` the regular card and
   * `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** Which slots have content, read when the card loads and when its light DOM changes. */
  @State() private filled: Record<CardSlot, boolean> = {
    header: false,
    title: false,
    subtitle: false,
    default: false,
    footer: false,
  };

  /** Follows the light DOM: children added or removed, their `slot` changed and text edited in place. */
  private slotObserver: MutationObserver = null;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
    if (Build.isBrowser && typeof MutationObserver !== "undefined") {
      this.slotObserver = new MutationObserver(this.readSlots);
      this.slotObserver.observe(this.element, {
        childList: true,
        characterData: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["slot"],
      });
    }
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.slotObserver?.disconnect();
    this.slotObserver = null;
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    // the light DOM is there on the server too, so the empty sections are left out there as well
    this.readSlots();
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

  private readSlots = () => {
    const next = slotsOf(this.element);
    const current = this.filled;
    // a new object only when something changed, so edits deep in the content do not re-render
    if ((Object.keys(next) as CardSlot[]).some((slot) => next[slot] !== current[slot])) this.filled = next;
  };

  render() {
    const filled = this.filled;
    const hasTitle = filled.title || !!this.header;
    const hasSubtitle = filled.subtitle || !!this.subtitle;
    const state = {
      deviceMode: this.resolvedDeviceMode,
      hasHeader: filled.header,
      hasTitle,
      hasSubtitle,
      hasContent: filled.default,
      hasFooter: filled.footer,
    };
    const context = { props: this, state, instance: this };
    const globalPT = config.get("pt", {});
    const section = (name: Exclude<keyof AnyCardPassThroughOptions, number | symbol>) =>
      splitPT(getPT("card", name, this.pt, context, globalPT));
    const rootPT = section("root");
    const headerPT = section("header");
    const bodyPT = section("body");
    const captionPT = section("caption");
    const titlePT = section("title");
    const subtitlePT = section("subtitle");
    const contentPT = section("content");
    const footerPT = section("footer");
    const hasBody = hasTitle || hasSubtitle || filled.default || filled.footer;

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-card any-component",
            filled.header && "any-card-has-header",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
        >
          <div
            {...headerPT.attrs}
            part={classNames("header", headerPT.part)}
            class={classNames("any-card-header", headerPT.class)}
            style={headerPT.style}
            hidden={!filled.header}
          >
            <slot name="header"></slot>
          </div>
          <div
            {...bodyPT.attrs}
            part={classNames("body", bodyPT.part)}
            class={classNames("any-card-body", bodyPT.class)}
            style={bodyPT.style}
            hidden={!hasBody}
          >
            <div
              {...captionPT.attrs}
              part={classNames("caption", captionPT.part)}
              class={classNames("any-card-caption", captionPT.class)}
              style={captionPT.style}
              hidden={!hasTitle && !hasSubtitle}
            >
              <div
                {...titlePT.attrs}
                part={classNames("title", titlePT.part)}
                class={classNames("any-card-title", titlePT.class)}
                style={titlePT.style}
                hidden={!hasTitle}
              >
                <slot name="title">{this.header}</slot>
              </div>
              <div
                {...subtitlePT.attrs}
                part={classNames("subtitle", subtitlePT.part)}
                class={classNames("any-card-subtitle", subtitlePT.class)}
                style={subtitlePT.style}
                hidden={!hasSubtitle}
              >
                <slot name="subtitle">{this.subtitle}</slot>
              </div>
            </div>
            <div
              {...contentPT.attrs}
              part={classNames("content", contentPT.part)}
              class={classNames("any-card-content", contentPT.class)}
              style={contentPT.style}
              hidden={!filled.default}
            >
              <slot></slot>
            </div>
            <div
              {...footerPT.attrs}
              part={classNames("footer", footerPT.part)}
              class={classNames("any-card-footer", footerPT.class)}
              style={footerPT.style}
              hidden={!filled.footer}
            >
              <slot name="footer"></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
