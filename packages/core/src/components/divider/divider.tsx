import { Build, Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AnyDividerPassThroughOptions } from "./divider-pt";

export type DividerLayout = "horizontal" | "vertical";
export type DividerType = "solid" | "dashed" | "dotted";
export type DividerAlign = "left" | "center" | "right" | "top" | "bottom";

const TYPES: DividerType[] = ["solid", "dashed", "dotted"];

/** Where the content sits along the line: at the start, in the middle or at the end. */
const POSITION: Record<DividerLayout, Partial<Record<DividerAlign, "start" | "center" | "end">>> = {
  horizontal: { left: "start", center: "center", right: "end" },
  vertical: { top: "start", center: "center", bottom: "end" },
};

/** The text of the light DOM content, the separator's name when it has no `ariaLabel`. */
const textOf = (host: HTMLElement): string => (host.textContent ?? "").replace(/\s+/g, " ").trim();

/**
 * Divider separates content: a horizontal line between sections, or a
 * vertical one between items in a row, optionally with content (text, an
 * icon) on the line.
 *
 * Its root is a `role="separator"` with `aria-orientation`. The children of
 * a separator are presentational, so a divider with content is named by
 * `ariaLabel` or else by the text of its content.
 *
 * `align` places the content: `left`, `center` or `right` on a horizontal
 * divider (`left` is the start of the line, the right side in a right-to-left
 * page), `top`, `center` or `bottom` on a vertical one; by default at the
 * start of a horizontal line and in the middle of a vertical one. The line is
 * `--dividerColor` and `--dividerWidth` thick; `--dividerSpacing` is the
 * room around it.
 *
 * In mobile mode (`deviceMode`) the divider leaves more room around it and
 * its content is larger, to match the mobile text.
 *
 * @slot - Content shown on the line, such as a label or an icon.
 * @part root - The separator element.
 * @part line - The lines before and after the content (one line without content).
 * @part content - The slotted content.
 */
@Component({ tag: "any-divider", styleUrl: "divider.scss", shadow: true })
export class AnyDivider {
  @Element() element: HTMLElement;

  /** Direction of the line: `horizontal` between sections, `vertical` between items in a row. */
  @Prop() layout: DividerLayout = "horizontal";

  /** Style of the line: `solid`, `dashed` or `dotted`. */
  @Prop() type: DividerType = "solid";

  /**
   * Position of the content: `left`, `center` or `right` for a horizontal
   * divider, `top`, `center` or `bottom` for a vertical one. Defaults to
   * `left` (horizontal) and `center` (vertical).
   */
  @Prop() align: DividerAlign = null;

  /** Accessible name of the separator. Defaults to the text of its content. */
  @Prop() ariaLabel: string = null;

  /** Inline style of the divider. */
  @Prop() anyStyle: any = null;

  /** Style class of the divider. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the divider sections. */
  @Prop() pt?: AnyDividerPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` leaves more room around the divider and uses
   * larger content, `desktop` the compact divider and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** The text of the content, read when the divider loads and when its content changes. */
  @State() private contentText = "";

  /** Whether anything is slotted. */
  @State() private hasContent = false;

  /** Follows the content: nodes added or removed and text changed in place (no `slotchange` for that). */
  private contentObserver: MutationObserver = null;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
    if (Build.isBrowser && typeof MutationObserver !== "undefined") {
      this.contentObserver = new MutationObserver(this.readContent);
      this.contentObserver.observe(this.element, { childList: true, characterData: true, subtree: true });
    }
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.contentObserver?.disconnect();
    this.contentObserver = null;
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    // the light DOM is there on the server too, so the name is server-rendered
    this.readContent();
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

  private readContent = () => {
    this.contentText = textOf(this.element);
    this.hasContent = Array.from(this.element.childNodes).some(
      (node) =>
        node.nodeType === 1 /* element */ || (node.nodeType === 3 /* text */ && !!node.textContent.trim()),
    );
  };

  private get resolvedLayout(): DividerLayout {
    return this.layout === "vertical" ? "vertical" : "horizontal";
  }

  private get position(): "start" | "center" | "end" {
    const layout = this.resolvedLayout;
    return POSITION[layout][this.align] ?? (layout === "vertical" ? "center" : "start");
  }

  render() {
    const layout = this.resolvedLayout;
    const type = TYPES.includes(this.type) ? this.type : "solid";
    const position = this.position;
    const context = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, layout, position, hasContent: this.hasContent },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("divider", "root", this.pt, context, globalPT));
    const linePT = splitPT(getPT("divider", "line", this.pt, context, globalPT));
    const contentPT = splitPT(getPT("divider", "content", this.pt, context, globalPT));
    const name = (this.ariaLabel || this.contentText || "").trim();
    const line = (side: "before" | "after") => (
      <span
        {...linePT.attrs}
        part={classNames("line", linePT.part)}
        class={classNames("any-divider-line", `any-divider-line-${side}`, linePT.class)}
        style={linePT.style}
      ></span>
    );

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", `any-divider-${layout}`, this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-divider any-component",
            `any-divider-${type}`,
            `any-divider-${position}`,
            this.hasContent && "any-divider-has-content",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
          role="separator"
          aria-orientation={layout}
          aria-label={name || undefined}
        >
          {line("before")}
          <span
            {...contentPT.attrs}
            part={classNames("content", contentPT.part)}
            class={classNames("any-divider-content", contentPT.class)}
            style={contentPT.style}
          >
            <slot></slot>
          </span>
          {line("after")}
        </div>
      </Host>
    );
  }
}
