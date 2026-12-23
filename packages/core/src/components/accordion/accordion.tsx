import {
  Component,
  Element,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  forceUpdate,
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
import type { AnyAccordionPassThroughOptions } from "./accordion-pt";

/**
 * Accordion groups content into collapsible panels: each `any-accordion-panel`
 * child is a panel with a header button. The headers follow the WAI-ARIA
 * accordion pattern (`aria-expanded`, `aria-controls`, a labelled `region`);
 * Arrow Up/Down move between the headers, Home and End to the first and last.
 * The accordion's `pt`, `unstyled`, `disabled` and `deviceMode` reach every
 * panel that does not set its own.
 *
 * In mobile mode (`deviceMode`) the headers and the toggle icon are
 * touch-sized and give pressed feedback instead of a hover state. Panels open
 * and close with a height animation, turned off under reduced motion.
 *
 * @slot - `any-accordion-panel` elements.
 * @part root - The host element.
 */
@Component({ tag: "any-accordion", styleUrl: "accordion.scss", shadow: true })
export class Accordion {
  @Element() element: HTMLElement;

  /**
   * Lets several panels be open at once. A header then toggles only its own
   * panel.
   */
  @Prop() multiple: boolean = false;

  /**
   * Lets a header close its open panel, so no panel is open. Without it one
   * panel always stays open (when `multiple` is off).
   */
  @Prop() collapsible: boolean = true;

  /**
   * Disables every panel: the headers cannot be focused or toggled.
   */
  @Prop() disabled: boolean = false;

  /**
   * Index of the open panel, `-1` when none is open. With `multiple`, the
   * first open panel. Updated when a header toggles a panel.
   */
  @Prop({ mutable: true }) activeIndex: number = 0;

  /**
   * Inline style of the accordion.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the accordion.
   */
  @Prop() styleClass: string = null;

  /**
   * Pass Through options for the accordion sections. The panel sections
   * (`panel`, `header`, `title`, `toggleIcon`, `content`) apply to every panel
   * without its own `pt`.
   */
  @Prop() pt?: AnyAccordionPassThroughOptions = null;

  /**
   * Removes the default styles of the accordion and its panels. Falls back to
   * the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses touch-sized headers and
   * toggle icons with pressed feedback instead of a hover state; `desktop`
   * keeps the compact headers and `auto` follows the viewport and touch input.
   * The panels inherit it. Inherits the closest ancestor's `deviceMode`, then
   * the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() private panels: HTMLAnyAccordionPanelElement[] = [];

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private isUnstyled = false;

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

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    this.loadPanels();
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  @Watch("activeIndex")
  activeIndexChanged() {
    this.syncPanels();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
    this.refreshPanels();
  }

  @Watch("pt")
  @Watch("disabled")
  inheritedChanged() {
    this.refreshPanels();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Listen("aOnToggle")
  handleToggle(event: CustomEvent<{ panel: HTMLElement }>) {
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

  /** Arrow Up/Down, Home and End move the focus between the enabled headers. */
  @Listen("keydown")
  handleKeyDown(event: KeyboardEvent) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const path = event.composedPath();
    const header = path.find(
      (node) => node instanceof HTMLElement && node.classList.contains("any-accordion-header")
    );
    const current = this.panels.find((panel) => path.includes(panel));
    if (!header || !current) return;
    const headers = this.panels
      .map((panel) => panel.shadowRoot?.querySelector<HTMLButtonElement>(".any-accordion-header"))
      .filter((button) => button && !button.disabled);
    if (!headers.length) return;
    const index = headers.indexOf(header as HTMLButtonElement);
    const target =
      event.key === "Home"
        ? headers[0]
        : event.key === "End"
          ? headers[headers.length - 1]
          : headers[(index + (event.key === "ArrowDown" ? 1 : -1) + headers.length) % headers.length];
    event.preventDefault();
    target?.focus();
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

  /** The panels read the inherited `pt`, `unstyled` and `disabled` while rendering. */
  private refreshPanels() {
    this.panels.forEach((panel) => forceUpdate(panel));
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(getPT("accordion", name, this.pt, { props: this, state, instance: this }, config.get("pt", {})));
  }

  render() {
    const rootPT = this.section("root", { deviceMode: this.resolvedDeviceMode });
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", "any-component", this.isUnstyled && "any-unstyled", rootPT.class, this.styleClass)}
        style={mergeStyles(this.anyStyle, rootPT.style)}
        part={classNames("root", rootPT.part)}
      >
        <div class="any-accordion">
          <slot onSlotchange={() => this.loadPanels()}></slot>
        </div>
      </Host>
    );
  }
}
