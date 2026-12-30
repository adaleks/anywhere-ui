import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from "@stencil/core";
import Iconify from "@iconify/iconify";
import { config } from "../../global/config";
import { loadIcons } from "../../utils/load-icons";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AnyAvatarPassThroughOptions } from "./avatar-pt";

export type AvatarSize = "normal" | "large" | "xlarge";
export type AvatarShape = "square" | "circle";

export interface AvatarImageErrorEvent {
  /** The URL of the image that failed to load. */
  image: string;
  /** The image's `error` event. */
  originalEvent: Event;
}

const SIZES: AvatarSize[] = ["normal", "large", "xlarge"];
const SHAPES: AvatarShape[] = ["square", "circle"];

/**
 * Avatar represents a person or an entity with an image, initials or an
 * icon, in that order of precedence. An image that fails to load falls back
 * to the label or the icon and emits `aOnImageError`.
 *
 * The avatar is one image for assistive technology: it is named by
 * `ariaLabel`, then by the shown image's `imageAlt`, then by the label;
 * without a name it is decorative and hidden from assistive technology. It
 * never takes the focus.
 *
 * Its size is `--avatarSize` (2rem, 3rem for `large`, 4rem for `xlarge`; set
 * it on the element, in CSS or through `anyStyle`), its colors
 * `--avatarBg` and `--avatarColor`. A badge sits on its corner through the
 * `badge` slot. Several avatars overlap in an `any-avatar-group`.
 *
 * In mobile mode (`deviceMode`) the normal avatar is larger, for list rows on
 * a phone.
 *
 * @slot badge - A badge (`any-badge`) shown on the top corner of the avatar.
 * @part root - The avatar element.
 * @part image - The image.
 * @part label - The label (initials).
 * @part icon - The icon.
 * @part badge - The corner that holds the slotted badge.
 */
@Component({ tag: "any-avatar", styleUrl: "avatar.scss", shadow: true })
export class AnyAvatar {
  @Element() element: HTMLElement;

  /** URL of the image. It wins over `label` and `icon` while it loads. */
  @Prop() image: string = null;

  /** Alternative text of the image, which also names the avatar while the image shows. */
  @Prop() imageAlt: string = null;

  /** Text of the avatar, usually initials such as `JD`. Shown without an image or when the image fails. */
  @Prop() label: string = null;

  /** Iconify icon shown without an image or a label, for example `fa-solid:user`. */
  @Prop() icon: string = null;

  /** Size of the avatar: `normal` (2rem), `large` (3rem) or `xlarge` (4rem). */
  @Prop() size: AvatarSize = "normal";

  /** Shape of the avatar: `square` (rounded corners) or `circle`. */
  @Prop() shape: AvatarShape = "square";

  /** Accessible name of the avatar, such as the person's full name. Wins over `imageAlt` and `label`. */
  @Prop() ariaLabel: string = null;

  /** Inline style of the avatar. */
  @Prop() anyStyle: any = null;

  /** Style class of the avatar. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the avatar sections. */
  @Prop() pt?: AnyAvatarPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` makes the normal avatar larger, `desktop` keeps
   * the compact one and `auto` follows the viewport and touch input. Inherits
   * the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the image fails to load; the avatar then shows its label or icon. */
  @Event() aOnImageError: EventEmitter<AvatarImageErrorEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  @State() private isUnstyled = false;

  /** The image URL that failed to load, so a new `image` is tried again. */
  @State() private failedImage: string = null;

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
  }

  componentDidLoad() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  componentDidRender() {
    this.renderIcon();
  }

  /** `unstyled` can change at runtime: re-render and swap the shadow styles. */
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  private get showsImage(): boolean {
    return !!this.image && this.failedImage !== this.image;
  }

  private get resolvedSize(): AvatarSize {
    return SIZES.includes(this.size) ? this.size : "normal";
  }

  private get resolvedShape(): AvatarShape {
    return SHAPES.includes(this.shape) ? this.shape : "square";
  }

  private get accessibleName(): string {
    const name = this.ariaLabel || (this.showsImage ? this.imageAlt : null) || this.label;
    return name?.trim() ? name.trim() : null;
  }

  private async renderIcon() {
    const target = this.element.shadowRoot?.querySelector<HTMLElement>(".any-avatar-icon");
    const icon = this.icon;
    if (!icon || !target || target.dataset.icon === icon) return;
    target.dataset.icon = icon;
    try {
      await loadIcons([icon]);
      if (target.dataset.icon === icon) target.innerHTML = Iconify.renderHTML(icon, {});
    } catch {
      delete target.dataset.icon;
    }
  }

  private onImageError = (event: Event) => {
    if (this.failedImage === this.image) return;
    this.failedImage = this.image;
    this.aOnImageError.emit({ image: this.image, originalEvent: event });
  };

  render() {
    const size = this.resolvedSize;
    const shape = this.resolvedShape;
    const showsImage = this.showsImage;
    const label = this.label?.trim() ? this.label : null;
    const context = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, imageFailed: !!this.image && !showsImage },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) => splitPT(getPT("avatar", name, this.pt, context, globalPT));
    const rootPT = section("root");
    const imagePT = section("image");
    const labelPT = section("label");
    const iconPT = section("icon");
    const badgePT = section("badge");
    const name = this.accessibleName;

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", `any-avatar-${size}`, `any-avatar-${shape}`, this.isUnstyled && "any-unstyled")}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-avatar any-component",
            showsImage && "any-avatar-image",
            rootPT.class,
            this.styleClass,
          )}
          style={mergeStyles(rootPT.style, this.anyStyle)}
          role={name ? "img" : undefined}
          aria-label={name ?? undefined}
          aria-hidden={name ? undefined : "true"}
        >
          {showsImage && (
            <img
              {...imagePT.attrs}
              part={classNames("image", imagePT.part)}
              class={classNames("any-avatar-img", imagePT.class)}
              style={imagePT.style}
              src={this.image}
              alt=""
              onError={this.onImageError}
            />
          )}
          {!showsImage && label && (
            <span
              {...labelPT.attrs}
              part={classNames("label", labelPT.part)}
              class={classNames("any-avatar-label", labelPT.class)}
              style={labelPT.style}
              aria-hidden="true"
            >
              {label}
            </span>
          )}
          {!showsImage && !label && this.icon && (
            <span
              {...iconPT.attrs}
              part={classNames("icon", iconPT.part)}
              class={classNames("any-avatar-icon", iconPT.class)}
              style={iconPT.style}
              aria-hidden="true"
            ></span>
          )}
        </div>
        <span
          {...badgePT.attrs}
          part={classNames("badge", badgePT.part)}
          class={classNames("any-avatar-badge", badgePT.class)}
          style={badgePT.style}
        >
          <slot name="badge"></slot>
        </span>
      </Host>
    );
  }
}
