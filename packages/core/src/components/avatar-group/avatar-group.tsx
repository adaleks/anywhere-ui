import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { TranslationKeys } from "../../utils/translation-keys";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AvatarShape, AvatarSize } from "../avatar/avatar";
import type { AnyAvatarGroupPassThroughOptions } from "./avatar-group-pt";

/** The avatars of the group: its `any-avatar` children, in order. */
const avatarsOf = (host: HTMLElement): HTMLElement[] =>
  Array.from(host.children).filter((child) => child.tagName.toLowerCase() === "any-avatar") as HTMLElement[];

/** A prop of an avatar, set as a property (frameworks) or as an attribute (HTML). */
const avatarProp = (avatar: HTMLElement, name: "size" | "shape"): string =>
  ((avatar as any)[name] as string) ?? avatar.getAttribute(name) ?? undefined;

/**
 * AvatarGroup overlaps its `any-avatar` children, each with a ring in the
 * page's background color, for a set of people such as the members of a
 * project.
 *
 * With `max` it shows that many avatars and stands for the rest with a "+N"
 * avatar that takes the size and shape of the first one and is named by the
 * `moreItems` translation ("3 more"). The hidden avatars stay in the page
 * (they are hidden by the group's own styles, so server rendering and
 * frameworks keep their children).
 *
 * The root is a `role="group"` named by `ariaLabel`. The overlap is
 * `--avatarGroupOverlap`, a share of each avatar's size (0.3).
 *
 * In mobile mode (`deviceMode`) the avatars of the group, which inherit it,
 * and the "+N" avatar use the mobile size.
 *
 * @slot - The `any-avatar` elements of the group.
 * @part root - The group element.
 * @part overflow - The "+N" avatar that stands for the avatars beyond `max`.
 */
@Component({ tag: "any-avatar-group", styleUrl: "avatar-group.scss", shadow: true })
export class AnyAvatarGroup {
  @Element() element: HTMLElement;

  /** How many avatars to show; the rest are hidden and counted by a "+N" avatar. All show when not set. */
  @Prop() max: number = null;

  /** Accessible name of the group, such as "Project members". */
  @Prop() ariaLabel: string = null;

  /** Inline style of the group. */
  @Prop() anyStyle: any = null;

  /** Style class of the group. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the group sections. */
  @Prop() pt?: AnyAvatarGroupPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` gives the avatars of the group and the "+N"
   * avatar the mobile size, `desktop` the compact one and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** How many avatars the group has. */
  @State() private count = 0;

  /** Size and shape of the first avatar, for the "+N" avatar. */
  @State() private firstSize: AvatarSize = undefined;
  @State() private firstShape: AvatarShape = undefined;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    // the children are there on the server too, so the "+N" avatar is server-rendered
    this.readAvatars();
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

  private readAvatars = () => {
    const avatars = avatarsOf(this.element);
    this.count = avatars.length;
    this.firstSize = avatars[0] ? (avatarProp(avatars[0], "size") as AvatarSize) : undefined;
    this.firstShape = avatars[0] ? (avatarProp(avatars[0], "shape") as AvatarShape) : undefined;
  };

  /** How many avatars show: `max` when it is a whole number from 1, else all. */
  private get shown(): number {
    const max = Math.floor(Number(this.max));
    return this.max != null && Number.isFinite(max) && max >= 1 ? Math.min(max, this.count) : this.count;
  }

  render() {
    const shown = this.shown;
    const hidden = this.count - shown;
    const context = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, count: this.count, hidden },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("avatar-group", "root", this.pt, context, globalPT));
    const overflowPT = splitPT(getPT("avatar-group", "overflow", this.pt, context, globalPT));
    const more = String(config.get("translations", {})?.[TranslationKeys.MORE_ITEMS] || "{0} more").replace("{0}", String(hidden));

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        {hidden > 0 && <style>{`::slotted(any-avatar:nth-of-type(n + ${shown + 1})) { display: none !important; }`}</style>}
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames("any-avatar-group any-component", rootPT.class, this.styleClass)}
          style={mergeStyles(rootPT.style, this.anyStyle)}
          role="group"
          aria-label={this.ariaLabel || undefined}
        >
          <slot onSlotchange={this.readAvatars}></slot>
          {hidden > 0 && (
            <any-avatar
              {...overflowPT.attrs}
              part={classNames("overflow", overflowPT.part)}
              class={classNames("any-avatar-group-overflow", overflowPT.class)}
              anyStyle={overflowPT.style}
              label={`+${hidden}`}
              ariaLabel={more}
              size={this.firstSize}
              shape={this.firstShape}
              unstyled={this.isUnstyled}
            ></any-avatar>
          )}
        </div>
      </Host>
    );
  }
}
