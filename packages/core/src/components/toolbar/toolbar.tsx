import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { getFocusableElements } from "../../utils/overlay";
import { FilledSlots, emptySlots, filledSlots, observeSlots, slotsChanged } from "../../utils/slots";
import type { AnyToolbarPassThroughOptions } from "./toolbar-pt";

const TOOLBAR_SLOTS = ["start", "center", "end"] as const;

/** How a toolbar that is wider than its container fits. */
export type ToolbarOverflow = "wrap" | "scroll";

/** Input types that use the arrow keys themselves (a caret, a value or a radio group). */
const ARROW_INPUT_TYPES = new Set(["button", "checkbox", "submit", "reset", "image", "color", "file"]);

/** Roles whose own keyboard behavior uses the arrow keys. */
const ARROW_ROLES = new Set([
  "combobox",
  "gridcell",
  "listbox",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "radio",
  "slider",
  "spinbutton",
  "tab",
  "textbox",
  "treeitem",
]);

/** Whether the element the key went to uses Left, Right, Home and End itself. */
const usesArrowKeys = (element: Element | null): boolean => {
  if (!element || !(element as HTMLElement).tagName) return false;
  const html = element as HTMLElement;
  if (html.isContentEditable) return true;
  const tag = html.tagName.toLowerCase();
  if (tag === "textarea" || tag === "select") return true;
  if (tag === "input") return !ARROW_INPUT_TYPES.has(((html as HTMLInputElement).type || "text").toLowerCase());
  const role = html.getAttribute("role");
  return !!role && ARROW_ROLES.has(role);
};

/**
 * Toolbar is a horizontal bar of actions: buttons, fields and other controls
 * in three groups, `start`, `center` and `end`. Content without a slot joins
 * the start group. A group without content is left out, and a toolbar with
 * nothing in it is not shown.
 *
 * The bar is a `role="toolbar"` named by `ariaLabel`. Every control keeps its
 * own Tab stop, and Left and Right (and Home and End) also move the focus
 * between the toolbar's controls in their Tab order, wrapping at the ends and
 * skipping disabled and hidden ones. A control that uses those keys itself,
 * such as a text field, a dropdown or a slider, keeps them.
 *
 * A toolbar wider than its container never overflows the page: by default
 * (`overflow="wrap"`) the groups and their controls wrap onto more rows,
 * and `overflow="scroll"` keeps one row that scrolls sideways inside the
 * toolbar. The look follows the tokens `--toolbarBg`, `--toolbarColor`,
 * `--toolbarBorder`, `--toolbarRadius`, `--toolbarPadding` and
 * `--toolbarGap`. In mobile mode (`deviceMode`) the controls inside follow
 * it (touch-sized buttons) and the gaps grow.
 *
 * @slot start - Controls at the start of the toolbar.
 * @slot - Content without a slot, shown in the start group after the `start` slot.
 * @slot center - Controls in the middle of the toolbar.
 * @slot end - Controls at the end of the toolbar.
 * @part root - The toolbar element (`role="toolbar"`).
 * @part start - The group at the start.
 * @part center - The group in the middle.
 * @part end - The group at the end.
 */
@Component({ tag: "any-toolbar", styleUrl: "toolbar.scss", shadow: true })
export class AnyToolbar {
  @Element() element: HTMLElement;

  /**
   * Accessible name of the toolbar, such as "Text formatting". Name every
   * toolbar when a page has more than one.
   */
  @Prop() ariaLabel: string = null;

  /**
   * How the toolbar fits when its controls are wider than its container:
   * `wrap` moves groups and controls onto more rows, `scroll` keeps one row
   * that scrolls sideways inside the toolbar.
   */
  @Prop() overflow: ToolbarOverflow = "wrap";

  /** Inline style of the toolbar. */
  @Prop() anyStyle: any = null;

  /** Style class of the toolbar. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the toolbar sections. */
  @Prop() pt?: AnyToolbarPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` gives the controls inside touch sizes (they follow
   * the toolbar) and more room between them, `desktop` the regular toolbar
   * and `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** Which slots have content, read when the toolbar loads and when its light DOM changes. */
  @State() private filled: FilledSlots<(typeof TOOLBAR_SLOTS)[number]> = emptySlots(TOOLBAR_SLOTS);

  /** Follows the light DOM: children added or removed, their `slot` changed and text edited in place. */
  private slotObserver: MutationObserver = null;

  private rootElement: HTMLElement = null;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
    this.slotObserver = observeSlots(this.element, this.readSlots);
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
    // the light DOM is there on the server too, so the empty groups are left out there as well
    this.readSlots();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  private readSlots = () => {
    const next = filledSlots(this.element, TOOLBAR_SLOTS);
    // a new object only when something changed, so edits deep in the content do not re-render
    if (slotsChanged(this.filled, next)) this.filled = next;
  };

  /** Left, Right, Home and End move the focus between the controls, in their Tab order. */
  private onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const path = event.composedPath() as Element[];
    if (usesArrowKeys(path[0] ?? null)) return;
    const items = getFocusableElements(this.rootElement);
    if (!items.length) return;
    // the control the key came from: the first element on its path that is one of the items
    const current = items.findIndex((item) => path.includes(item));
    const rtl = getComputedStyle(this.rootElement).direction === "rtl";
    const forward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else if (current < 0) next = forward ? 0 : items.length - 1;
    else next = (current + (forward ? 1 : -1) + items.length) % items.length;
    event.preventDefault();
    items[next].focus();
  };

  render() {
    const filled = this.filled;
    const hasStart = filled.start || filled.default;
    const isEmpty = !hasStart && !filled.center && !filled.end;
    const overflow: ToolbarOverflow = this.overflow === "scroll" ? "scroll" : "wrap";
    const state = {
      deviceMode: this.resolvedDeviceMode,
      overflow,
      hasStart,
      hasCenter: filled.center,
      hasEnd: filled.end,
      empty: isEmpty,
    };
    const context = { props: this, state, instance: this };
    const globalPT = config.get("pt", {});
    const section = (name: Exclude<keyof AnyToolbarPassThroughOptions, number | symbol>) =>
      splitPT(getPT("toolbar", name, this.pt, context, globalPT));
    const rootPT = section("root");
    const startPT = section("start");
    const centerPT = section("center");
    const endPT = section("end");

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          ref={(element) => (this.rootElement = element)}
          role="toolbar"
          aria-label={this.ariaLabel || undefined}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-toolbar any-component",
            overflow === "scroll" && "any-toolbar-scroll",
            filled.center && "any-toolbar-has-center",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
          hidden={isEmpty}
          onKeyDown={this.onKeyDown}
        >
          <div
            {...startPT.attrs}
            part={classNames("start", startPT.part)}
            class={classNames("any-toolbar-group any-toolbar-start", startPT.class)}
            style={startPT.style}
            hidden={!hasStart}
          >
            <slot name="start"></slot>
            <slot></slot>
          </div>
          <div
            {...centerPT.attrs}
            part={classNames("center", centerPT.part)}
            class={classNames("any-toolbar-group any-toolbar-center", centerPT.class)}
            style={centerPT.style}
            hidden={!filled.center}
          >
            <slot name="center"></slot>
          </div>
          <div
            {...endPT.attrs}
            part={classNames("end", endPT.part)}
            class={classNames("any-toolbar-group any-toolbar-end", endPT.class)}
            style={endPT.style}
            hidden={!filled.end}
          >
            <slot name="end"></slot>
          </div>
        </div>
      </Host>
    );
  }
}
