import {
  AttachInternals,
  Build,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import Iconify from "@iconify/iconify";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyRatingPassThroughOptions } from "./rating-pt";
import { externalLabelText, nativeValidationMessage, setFormValue } from "../../utils/helpers";
import { loadIcons } from "../../utils/load-icons";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import { TranslationKeys } from "../../utils/translation-keys";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";

let ratingIds = 0;

/** The built-in star: filled when selected, outlined otherwise (CSS). */
const STAR_PATH =
  "M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z";

/**
 * Rating takes a score from 1 to `stars`, shown as a row of stars. A click or a tap picks a star,
 * and with `cancel` (the default) picking the current star again clears the score.
 *
 * The stars form a radio group: Tab reaches the group once (the selected star, or the first), the
 * arrow keys change the score (mirrored right-to-left), Home and End pick the first and the last,
 * a digit picks that star, and with `cancel` Backspace, Delete and 0 clear it. A pointer hovering a
 * star previews the score.
 *
 * The stars are drawn by a built-in icon; `selectedIcon` and `unselectedIcon` take Iconify names
 * instead (`fa-solid:heart`).
 *
 * It is a form-associated custom element: inside a `<form>` it submits the score under `name`, and
 * a `<label for>` outside it points to the host's `id` (it names the group).
 *
 * @part root - The group of stars.
 * @part star - Every star.
 * @part starSelected - A star up to the score (together with `star`).
 * @part icon - The icon inside every star.
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-rating",
  styleUrl: "rating.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class AnyRating {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** The score, from 1 to `stars`, or `null` when nothing is picked. */
  @Prop({ mutable: true }) value: number | null = null;

  /** The number of stars. */
  @Prop() stars: number = 5;

  /**
   * Picking the current star again, Backspace, Delete or 0 clears the score. Set
   * `cancel="false"` (or the property to `false`) to keep a score once picked.
   */
  @Prop({ mutable: true }) cancel: boolean = true;

  /** Iconify icon of a selected star, for example `fa-solid:heart`. Defaults to a built-in star. */
  @Prop() selectedIcon: string = null;

  /** Iconify icon of an unselected star. Defaults to `selectedIcon`, or the built-in star. */
  @Prop() unselectedIcon: string = null;

  /** Name of the form field the score is submitted under. */
  @Prop() name: string = `any-rating-${ratingIds++}`;

  /** Disables the stars. */
  @Prop() disabled: boolean = false;

  /** The score cannot be changed; the stars still take the focus. */
  @Prop() readonly: boolean = false;

  /** A score must be picked before the form is submitted. */
  @Prop() required: boolean = false;

  /** Marks the score as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the stars. */
  @Prop() helperText: string;

  /**
   * Accessible label of each star; `{0}` is its value and `{1}` the number of stars. Defaults to the
   * `ratingStar` translation ("3 of 5 stars").
   */
  @Prop() starLabel: string;

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the rating sections. */
  @Prop() pt?: AnyRatingPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` gives every star the touch target (44px) and a larger
   * icon, `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the score changes (`null` when it is cleared). */
  @Event() valueChange: EventEmitter<number | null>;

  /** Emitted when the focus enters the stars. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the focus leaves the stars. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** The star a pointer hovers (its value), previewed instead of the score. */
  @State() hovered: number | null = null;

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["cancel"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  private starElements: HTMLElement[] = [];
  private root?: HTMLElement;
  private isUnstyled = false;
  /** The focus is on one of the stars. */
  private hasFocus = false;
  /** The icon names the stars show, once loaded (`selected|unselected`). */
  private renderedIcons = "";

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("value")
  @Watch("stars")
  valueChanged() {
    const value = this.normalize(this.value);
    if (value !== this.value) this.value = value;
  }

  @Watch("selectedIcon")
  @Watch("unselectedIcon")
  iconsChanged() {
    this.renderedIcons = "";
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.applyStyles();
  }

  /** Moves the focus to the selected star (the first one without a score). */
  @Method()
  async setFocus(): Promise<void> {
    if (this.disabled) return;
    this.starElements[this.tabStop - 1]?.focus();
  }

  connectedCallback() {
    this.falseAttributes.connect();
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.valueChanged();
  }

  componentDidLoad() {
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
  }

  componentDidRender() {
    this.updateValidity();
    this.renderIcons();
  }

  private applyStyles() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  private get count(): number {
    const stars = Math.floor(Number(this.stars));
    return Number.isFinite(stars) && stars > 0 ? Math.min(stars, 50) : 5;
  }

  /** A whole score from 1 to the number of stars, or `null`. */
  private normalize(value: unknown): number | null {
    if (value === null || value === undefined || value === "") return null;
    const score = Math.round(Number(value));
    if (!Number.isFinite(score) || score < 1) return null;
    return Math.min(score, this.count);
  }

  /** The star Tab reaches: the selected one, or the first. */
  private get tabStop(): number {
    return this.value ?? 1;
  }

  private get editable(): boolean {
    return !this.disabled && !this.readonly;
  }

  private commit(value: number | null) {
    if (value === this.value) return;
    this.value = value;
    // the form sees the score at once, not after the next render
    setFormValue(this.internals, this.name, value === null ? null : String(value), this.disabled);
    this.updateValidity();
    this.valueChange.emit(value);
  }

  private pick(star: number) {
    if (!this.editable) return;
    this.commit(this.cancel && this.value === star ? null : star);
  }

  private focusStar(star: number) {
    this.syncTabStop();
    this.starElements[Math.max(1, Math.min(star, this.count)) - 1]?.focus();
  }

  /**
   * Moves the roving tab stop at once: the render that would move it waits for a frame, and a Tab
   * pressed before it would leave the group through the star that held the stop before.
   */
  private syncTabStop() {
    if (this.disabled) return;
    const stop = this.tabStop;
    this.starElements.forEach((star, index) => star?.setAttribute("tabindex", index + 1 === stop ? "0" : "-1"));
  }

  private onStarClick(star: number) {
    if (this.disabled) return;
    this.pick(star);
    this.focusStar(this.tabStop);
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    const rtl = Build.isBrowser && this.root ? getComputedStyle(this.root).direction === "rtl" : false;
    const count = this.count;
    const current = this.value ?? 0;
    let next: number | null | undefined;
    switch (event.key) {
      case "ArrowRight":
        next = rtl ? current - 1 : current + 1;
        break;
      case "ArrowLeft":
        next = rtl ? current + 1 : current - 1;
        break;
      case "ArrowUp":
        next = current + 1;
        break;
      case "ArrowDown":
        next = current - 1;
        break;
      case "Home":
        next = 1;
        break;
      case "End":
        next = count;
        break;
      case " ":
      case "Enter": {
        // the focused star, as a click
        const index = this.starElements.indexOf(this.element.shadowRoot?.activeElement as HTMLElement);
        if (index < 0) return;
        event.preventDefault();
        this.pick(index + 1);
        this.focusStar(this.tabStop);
        return;
      }
      case "Backspace":
      case "Delete":
      case "0":
        if (!this.cancel) return;
        next = null;
        break;
      default:
        if (/^[1-9]$/.test(event.key) && Number(event.key) <= count) {
          next = Number(event.key);
          break;
        }
        return;
    }
    event.preventDefault();
    if (!this.editable) return;
    // the arrows stop at the first and the last star (a score below 1 is no score)
    if (next !== null) next = Math.max(1, Math.min(next, count));
    this.commit(next);
    this.focusStar(this.tabStop);
  };

  /** The focus moved onto the stars from outside (tracked as a state, as InputOtp does). */
  private onFocusIn = (event: FocusEvent) => {
    if (this.hasFocus) return;
    this.hasFocus = true;
    this.aOnFocus.emit(event);
  };

  private onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && this.root?.contains(next)) return;
    this.hasFocus = false;
    this.aOnBlur.emit(event);
  };

  private onPointerOver(star: number, event: PointerEvent) {
    // only a hovering pointer previews: a tap would leave the preview behind
    if (event.pointerType !== "mouse" || !this.editable) return;
    if (this.hovered !== star) this.hovered = star;
  }

  private onPointerLeave = () => {
    if (this.hovered !== null) this.hovered = null;
  };

  /** Hands `required` to the form, with the browser's own message. */
  private updateValidity() {
    const internals = this.internals;
    if (!Build.isBrowser || typeof internals?.setValidity !== "function") return;
    if (this.disabled || !this.required || this.value !== null) {
      internals.setValidity({});
    } else {
      internals.setValidity({ valueMissing: true }, nativeValidationMessage("valueMissing"), this.starElements[0] ?? undefined);
    }
  }

  /** Writes the Iconify icons into the stars once they are loaded (browser only). */
  private async renderIcons() {
    if (!Build.isBrowser || !this.selectedIcon) return;
    const selected = this.selectedIcon;
    const unselected = this.unselectedIcon || selected;
    const key = `${selected}|${unselected}|${this.count}|${this.value}|${this.hovered}`;
    if (this.renderedIcons === key) return;
    this.renderedIcons = key;
    try {
      await loadIcons(Array.from(new Set([selected, unselected])));
    } catch {
      this.renderedIcons = "";
      return;
    }
    if (this.renderedIcons !== key) return;
    const html = { selected: Iconify.renderHTML(selected, {}), unselected: Iconify.renderHTML(unselected, {}) };
    this.starElements.forEach((star) => {
      const icon = star?.querySelector<HTMLElement>(".any-rating-icon");
      if (!icon) return;
      const kind = star.classList.contains("any-rating-star-on") ? "selected" : "unselected";
      if (icon.dataset.icon !== kind + html[kind].length) {
        icon.innerHTML = html[kind];
        icon.dataset.icon = kind + html[kind].length;
      }
    });
  }

  private starName(star: number): string {
    const label = this.starLabel ?? config.get("translations", {})?.[TranslationKeys.RATING_STAR] ?? "{0} of {1} stars";
    return String(label)
      .replace("{0}", String(star))
      .replace("{1}", String(this.count));
  }

  render() {
    const count = this.count;
    const shown = this.hovered ?? this.value ?? 0;
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        hovered: this.hovered,
        disabled: this.disabled,
        readonly: this.readonly,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) => splitPT(getPT("rating", name, this.pt, ptContext, globalPT));
    const rootPT = section("root");
    const starPT = section("star");
    const iconPT = section("icon");
    const helperPT = section("helper");
    const helperId = `${this.name}-helper`;
    const customIcons = Build.isBrowser && !!this.selectedIcon;
    this.starElements.length = count;

    setFormValue(this.internals, this.name, this.value === null ? null : String(this.value), this.disabled);

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          ref={(el) => {
            if (el && el !== this.root) {
              this.root?.removeEventListener("focusin", this.onFocusIn);
              this.root?.removeEventListener("focusout", this.onFocusOut);
              el.addEventListener("focusin", this.onFocusIn);
              el.addEventListener("focusout", this.onFocusOut);
              this.root = el;
            }
          }}
          class={classNames(
            "any-element any-component any-rating",
            this.disabled && "any-disabled",
            this.readonly && "any-rating-readonly",
            this.invalid && "any-invalid",
            this.styleClass,
            rootPT.class,
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div
            class="any-rating-stars"
            role="radiogroup"
            aria-label={rootPT.attrs?.["aria-label"] ?? this.externalLabel}
            aria-required={this.required ? "true" : undefined}
            aria-invalid={this.invalid ? "true" : undefined}
            aria-disabled={this.disabled ? "true" : undefined}
            aria-readonly={this.readonly ? "true" : undefined}
            aria-describedby={this.helperText ? helperId : undefined}
            onKeyDown={this.onKeyDown}
            onPointerLeave={this.onPointerLeave}
          >
            {Array.from({ length: count }, (_, index) => {
              const star = index + 1;
              const on = star <= shown;
              const selected = this.value !== null && star <= this.value;
              return (
                <span
                  {...starPT.attrs}
                  part={classNames("star", selected && "starSelected", starPT.part)}
                  ref={(el) => (this.starElements[index] = el as HTMLElement)}
                  role="radio"
                  aria-checked={this.value === star ? "true" : "false"}
                  aria-label={this.starName(star)}
                  // a disabled star has no tabindex at all: -1 would still take the focus on a click
                  tabindex={this.disabled ? undefined : star === this.tabStop ? 0 : -1}
                  class={classNames(
                    "any-rating-star",
                    on && "any-rating-star-on",
                    this.hovered !== null && "any-rating-star-preview",
                    starPT.class,
                  )}
                  style={starPT.style}
                  onClick={() => this.onStarClick(star)}
                  onPointerOver={(event) => this.onPointerOver(star, event)}
                >
                  <span
                    {...iconPT.attrs}
                    part={classNames("icon", iconPT.part)}
                    class={classNames("any-rating-icon", customIcons && "any-rating-icon-custom", iconPT.class)}
                    style={iconPT.style}
                    aria-hidden="true"
                  >
                    {!customIcons && (
                      <svg class="any-rating-builtin" viewBox="0 0 24 24" width="1em" height="1em" focusable="false">
                        <path d={STAR_PATH} />
                      </svg>
                    )}
                  </span>
                </span>
              );
            })}
          </div>
          {this.helperText && (
            <small
              {...helperPT.attrs}
              part={classNames("helper", helperPT.part)}
              id={helperId}
              class={classNames(
                // the shared helper text of the input skin (input-text.scss)
                "any-input-text-helper any-rating-helper",
                this.invalid && "any-invalid-helper",
                helperPT.class,
              )}
              style={helperPT.style}
            >
              {this.helperText}
            </small>
          )}
        </div>
      </Host>
    );
  }
}
