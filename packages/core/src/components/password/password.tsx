import {
  AttachInternals,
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
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyPasswordPassThroughOptions } from "./password-pt";
import { externalLabelText, setFormValidity, setFormValue } from "../../utils/helpers";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import { containComponentEvents } from "../../utils/events";
import { TranslationKeys } from "../../utils/translation-keys";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import {
  emptyFieldSlots,
  fieldClasses,
  FieldSlots,
  FieldSlotsController,
  renderFieldSlot,
  renderFloatLabel,
  renderStaticLabel,
} from "../../utils/form-field";

/** How strong the typed password is (`none` while the field is empty). */
export type PasswordStrength = "none" | "weak" | "medium" | "strong";

/** Lower and upper case, or a letter and a digit, and at least 6 characters. */
const MEDIUM_REGEX =
  "^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})";
/** Lower case, upper case and a digit, and at least 8 characters. */
const STRONG_REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})";

/** A pattern from a prop; an invalid one falls back to the default. */
const toRegExp = (pattern: string | null | undefined, fallback: string): RegExp => {
  try {
    return new RegExp(pattern || fallback);
  } catch {
    return new RegExp(fallback);
  }
};

let passwordIds = 0;

/**
 * Password is a password field with an optional show/hide button (`toggleMask`) and a strength
 * meter (`feedback`). The meter shows in a panel under the field while it has the focus, with a
 * `footer` slot for a list of requirements; in mobile mode it shows inline under the field. It is a
 * form-associated custom element: inside a `<form>` it submits its value under `name`, and a
 * `<label for>` outside it points to the host's `id`.
 *
 * @part root - The component root.
 * @part input - The password input.
 * @part toggle - The show/hide button in the field (`toggleMask`).
 * @part panel - The strength feedback: a floating panel, inline under the field in mobile mode (`feedback`).
 * @part meter - The track of the strength meter.
 * @part meterLabel - The filled part of the meter, sized and colored by the strength.
 * @part info - The strength text (the prompt before anything is typed).
 * @part helper - Helper or error text.
 * @part label - The label of the field (`label`).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 * @slot footer - Content under the strength meter, such as a list of requirements.
 */
@Component({
  tag: "any-password",
  styleUrl: "password.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class AnyPassword {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** The password. */
  @Prop({ mutable: true }) value: string = null;

  /**
   * Id of the native input inside the shadow root. A `<label for>` outside the component points to
   * the host's `id` instead.
   */
  @Prop() inputId: string = `any-password-${passwordIds++}`;

  /** Name of the form field the password is submitted under. */
  @Prop() name: string = this.inputId;

  /**
   * Label of the field: it names the field for screen readers and stands above it, or in it with
   * `floatLabel`.
   */
  @Prop() label: string = null;

  /**
   * Floats the label: it lies in the empty field like a placeholder and moves out of the way on
   * focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave
   * about 1.25rem there, `on` on its top border and `in` inside a taller box.
   */
  @Prop() floatLabel: boolean | "over" | "in" | "on" = false;

  /**
   * How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`.
   * With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing`
   * set the duration and the easing.
   */
  @Prop() floatLabelAnimation: "slide" | "fade" | "none" = "slide";

  /** Text shown in the empty field. */
  @Prop() placeholder: string = null;

  /** Disables the field, the show/hide button and the strength panel. */
  @Prop() disabled: boolean = false;

  /** The password cannot be changed; the show/hide button still works. */
  @Prop() readonly: boolean = false;

  /** The field must be filled before the form is submitted. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the field. */
  @Prop() helperText: string;

  /** Maximum number of characters. */
  @Prop() maxlength: number;

  /**
   * The `autocomplete` attribute of the input, which tells password managers what the field is:
   * `current-password` for a sign-in form, `new-password` for a new one. Defaults to
   * `new-password` with `feedback` and `current-password` without it.
   */
  @Prop() autocomplete: string;

  /** Shows a button in the field that shows or hides the password. */
  @Prop() toggleMask: boolean = false;

  /**
   * Accessible label of the show/hide button (`aria-pressed` tells whether the password is shown).
   * Defaults to the `showPassword` translation.
   */
  @Prop() toggleLabel: string;

  /**
   * Shows the strength of the typed password: a meter and a text in a panel under the field while
   * it has the focus (inline under the field in mobile mode).
   */
  @Prop() feedback: boolean = false;

  /** Text shown before anything is typed. Defaults to the `passwordPrompt` translation. */
  @Prop() promptLabel: string;

  /** Text of a weak password. Defaults to the `weak` translation. */
  @Prop() weakLabel: string;

  /** Text of a medium password. Defaults to the `medium` translation. */
  @Prop() mediumLabel: string;

  /** Text of a strong password. Defaults to the `strong` translation. */
  @Prop() strongLabel: string;

  /**
   * Pattern a medium password matches. The default asks for two of lower case, upper case and
   * digits, and at least 6 characters.
   */
  @Prop() mediumRegex: string = MEDIUM_REGEX;

  /**
   * Pattern a strong password matches. The default asks for lower case, upper case and a digit, and
   * at least 8 characters.
   */
  @Prop() strongRegex: string = STRONG_REGEX;

  /** Show animation of the strength panel. */
  @Prop() showAnimation: string = "fadeScaleIn";

  /** Hide animation of the strength panel. */
  @Prop() hideAnimation: string = "fadeScaleOut";

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the password sections. */
  @Prop() pt?: AnyPasswordPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px field and show/hide
   * button) and shows the strength inline under the field instead of a floating panel, `desktop`
   * the theme sizes and the panel, and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the password changes. */
  @Event() valueChange: EventEmitter<string>;

  /** Emitted when the input receives the focus. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the input loses the focus. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** The password is shown as text (`toggleMask`). */
  @State() unmasked = false;

  /** The focus is in the field or on its show/hide button. */
  @State() focused = false;

  /** Escape closed the strength panel; typing opens it again. */
  @State() panelDismissed = false;

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  private nativeInput?: HTMLInputElement;
  private root?: HTMLElement;
  private isUnstyled = false;

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("value")
  valueChanged() {
    if (this.nativeInput && this.nativeInput.value !== (this.value ?? "")) {
      this.nativeInput.value = this.value ?? "";
    }
  }

  @Watch("disabled")
  disabledChanged() {
    if (this.disabled) {
      this.unmasked = false;
      this.focused = false;
    }
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.applyStyles();
  }

  /** Returns the native `<input>` element inside the shadow root. */
  @Method()
  async getNativeElement(): Promise<HTMLInputElement | null> {
    return this.nativeInput ?? null;
  }

  /** Moves the focus to the native input. */
  @Method()
  async setFocus(): Promise<void> {
    if (this.disabled) return;
    this.nativeInput?.focus();
  }

  connectedCallback() {
    this.deviceModeController.connect();
    this.fieldSlotsController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.fieldSlotsController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    // the show/hide button's events stay inside the field
    containComponentEvents(this.element.shadowRoot);
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
  }

  componentDidRender() {
    setFormValidity(this.internals, this.nativeInput);
  }

  private applyStyles() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private translation(prop: string | undefined, key: string): string {
    return prop ?? config.get("translations", {})?.[key] ?? "";
  }

  /** The strength of the current value. */
  private get strength(): PasswordStrength {
    const value = this.value ?? "";
    if (!value) return "none";
    if (toRegExp(this.strongRegex, STRONG_REGEX).test(value)) return "strong";
    if (toRegExp(this.mediumRegex, MEDIUM_REGEX).test(value)) return "medium";
    return "weak";
  }

  private strengthText(strength: PasswordStrength): string {
    switch (strength) {
      case "weak":
        return this.translation(this.weakLabel, TranslationKeys.WEAK);
      case "medium":
        return this.translation(this.mediumLabel, TranslationKeys.MEDIUM);
      case "strong":
        return this.translation(this.strongLabel, TranslationKeys.STRONG);
      default:
        return this.translation(this.promptLabel, TranslationKeys.PASSWORD_PROMPT);
    }
  }

  private onInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.panelDismissed = false;
    if (this.value !== value) {
      this.value = value;
      this.valueChange.emit(value);
    }
  }

  private onInputFocus(event: FocusEvent) {
    this.aOnFocus.emit(event);
  }

  private onInputBlur(event: FocusEvent) {
    this.aOnBlur.emit(event);
  }

  private onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && this.panelVisible) {
      // closes the panel only: the field keeps the focus and the value
      event.stopPropagation();
      this.panelDismissed = true;
    }
  }

  /** The focus moved into the field or onto its show/hide button. */
  private onFocusIn = () => {
    if (this.disabled) return;
    if (!this.focused) this.panelDismissed = false;
    this.focused = true;
  };

  /** The focus left the component (not a move between the field and its button). */
  private onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.root?.contains(next) || this.element.contains(next))) return;
    this.focused = false;
  };

  private toggleUnmasked() {
    if (this.disabled || !this.toggleMask) return;
    this.unmasked = !this.unmasked;
  }

  /** The floating strength panel (desktop) is open. */
  private get panelVisible() {
    return (
      this.feedback &&
      !this.isMobile &&
      this.focused &&
      !this.panelDismissed &&
      !this.disabled &&
      !this.readonly
    );
  }

  /** The inline strength (mobile) shows while the field has the focus or a value. */
  private get inlineVisible() {
    return (
      this.feedback &&
      this.isMobile &&
      !this.disabled &&
      !this.readonly &&
      (this.focused || !!this.value)
    );
  }

  render() {
    const strength = this.strength;
    const mobile = this.isMobile;
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        disabled: this.disabled,
        readonly: this.readonly,
        unmasked: this.unmasked,
        strength,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) =>
      splitPT(getPT("password", name, this.pt, ptContext, globalPT));
    const rootPT = section("root");
    const inputPT = section("input");
    const togglePT = section("toggle");
    const panelPT = section("panel");
    const meterPT = section("meter");
    const meterLabelPT = section("meterLabel");
    const infoPT = section("info");
    const helperPT = section("helper");
    const label = {
      label: this.label,
      floatLabel: this.floatLabel,
      htmlFor: this.inputId,
      pt: section("label"),
      focus: () => this.nativeInput?.focus(),
    };

    const helperId = `${this.inputId}-helper`;
    const infoId = `${this.inputId}-info`;
    const showsStrength = this.panelVisible || this.inlineVisible;
    const describedBy = classNames(
      this.helperText && helperId,
      showsStrength && infoId
    );
    const toggleLabel = this.translation(this.toggleLabel, TranslationKeys.SHOW_PASSWORD);
    const autocomplete =
      this.autocomplete ?? (this.feedback ? "new-password" : "current-password");

    setFormValue(this.internals, this.name, this.value, this.disabled);

    const strengthContent = [
      <div
        {...meterPT.attrs}
        part={classNames("meter", meterPT.part)}
        class={classNames("any-password-meter", meterPT.class)}
        style={meterPT.style}
      >
        <div
          {...meterLabelPT.attrs}
          part={classNames("meterLabel", meterLabelPT.part)}
          class={classNames(
            "any-password-meter-label",
            `any-password-${strength}`,
            meterLabelPT.class
          )}
          style={meterLabelPT.style}
        ></div>
      </div>,
      <div
        {...infoPT.attrs}
        part={classNames("info", infoPT.part)}
        id={infoId}
        class={classNames("any-password-info", `any-password-info-${strength}`, infoPT.class)}
        style={infoPT.style}
        aria-live="polite"
      >
        {this.strengthText(strength)}
      </div>,
      <slot name="footer" />,
    ];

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
            "any-element any-component any-password",
            this.toggleMask && "any-password-has-toggle",
            this.disabled && "any-disabled",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          {renderStaticLabel(label)}
          <div
            class={classNames(
              "any-password-field",
              fieldClasses({ label: this.label, floatLabel: this.floatLabel, animation: this.floatLabelAnimation, slots: this.fieldSlots, filled: !!this.value })
            )}
          >
            {renderFloatLabel(label)}
            {renderFieldSlot("fieldStart", this.fieldSlots, section("fieldStart"))}
            <input
              {...inputPT.attrs}
              part={classNames("input", inputPT.part)}
              ref={(el) => (this.nativeInput = el as HTMLInputElement)}
              id={this.inputId}
              name={this.name}
              type={this.unmasked ? "text" : "password"}
              class={classNames(
                "any-inputtext any-corner-all any-password-input any-field-control",
                this.value && "any-filled",
                this.invalid && "any-invalid",
                inputPT.class
              )}
              style={inputPT.style}
              value={this.value ?? ""}
              placeholder={this.placeholder}
              disabled={this.disabled}
              readOnly={this.readonly}
              required={this.required}
              maxLength={this.maxlength}
              autocomplete={autocomplete}
              // a shown password is still a password: no spelling or capital fix-ups
              autocapitalize="off"
              spellcheck={false}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={describedBy || undefined}
              aria-label={inputPT.attrs?.["aria-label"] ?? (this.label ? undefined : this.externalLabel)}
              onInput={(event) => this.onInput(event)}
              onFocus={(event) => this.onInputFocus(event)}
              onBlur={(event) => this.onInputBlur(event)}
              onKeyDown={(event) => this.onKeyDown(event)}
            />
            {renderFieldSlot("fieldEnd", this.fieldSlots, section("fieldEnd"))}
            {this.toggleMask && (
              <any-button
                {...togglePT.attrs}
                part={classNames("toggle", togglePT.part)}
                class={classNames("any-password-toggle", togglePT.class)}
                style={togglePT.style}
                styleClass="any-button-text any-button-rounded"
                icon={this.unmasked ? "fa-solid:eye-slash" : "fa-solid:eye"}
                disabled={this.disabled}
                ripple={false}
                unstyled={this.isUnstyled}
                deviceMode={this.resolvedDeviceMode}
                pt={{
                  root: {
                    "aria-label": toggleLabel,
                    "aria-pressed": this.unmasked ? "true" : "false",
                    "aria-controls": this.inputId,
                  },
                }}
                // a click keeps the focus (and the strength panel) in the field
                onMouseDown={(event: MouseEvent) => event.preventDefault()}
                onClick={() => this.toggleUnmasked()}
              ></any-button>
            )}
          </div>
          {this.helperText && (
            <small
              {...helperPT.attrs}
              part={classNames("helper", helperPT.part)}
              id={helperId}
              class={classNames(
                // the shared helper text of the input skin (input-text.scss)
                "any-input-text-helper any-password-helper",
                this.invalid && "any-invalid-helper",
                helperPT.class
              )}
              style={helperPT.style}
            >
              {this.helperText}
            </small>
          )}
          {this.feedback && !mobile && (
            <any-overlay
              target={this.element}
              visible={this.panelVisible}
              showAnimation={this.showAnimation}
              hideAnimation={this.hideAnimation}
              deviceMode="desktop"
            >
              <div
                {...panelPT.attrs}
                part={classNames("panel", panelPT.part)}
                class={classNames("any-password-panel", panelPT.class)}
                style={panelPT.style}
              >
                {strengthContent}
              </div>
            </any-overlay>
          )}
          {this.inlineVisible && (
            <div
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              class={classNames("any-password-panel any-password-inline", panelPT.class)}
              style={panelPT.style}
            >
              {strengthContent}
            </div>
          )}
        </div>
      </Host>
    );
  }
}
