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
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyInputMaskPassThroughOptions } from "./input-mask-pt";
import { externalLabelText, nativeValidationMessage, setFormValue } from "../../utils/helpers";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import {
  emptyFieldSlots,
  fieldClasses,
  FieldSlots,
  FieldSlotsController,
  renderFieldSlot,
  renderFloatLabel,
  renderStaticLabel,
} from "../../utils/form-field";
import { EditKind, MaskToken, ParsedMask, applyEdit, diffText, fit, format, isComplete, parseMask, tokenPosition } from "./mask";

/** Detail of `aOnComplete`: the value once every required character is typed. */
export interface InputMaskCompleteEvent {
  /** The value, raw or formatted as `unmask` says. */
  value: string;
}

let inputMaskIds = 0;

/**
 * InputMask is a text field that takes its input in a fixed format, such as a phone number, a date
 * or an ID. The `mask` has tokens: `9` a digit, `a` a letter and `*` a letter or a digit; every other
 * character is a literal that the field types itself (`\` before a token makes it a literal), and the
 * tokens after a `?` are optional.
 *
 * While the field has the focus it shows the whole mask, with `slotChar` in the empty places;
 * characters that do not fit are left out, and a paste, an input method or a phone keyboard go
 * through the same rules (an all-digit mask opens the numeric keyboard). `value` holds the formatted
 * text, or with `unmask` only the typed characters. When the field loses the focus with an incomplete
 * mask, `autoClear` empties it; otherwise the incomplete value stays and the field reports it to the
 * form as not matching the format.
 *
 * It is a form-associated custom element: inside a `<form>` it submits its value under `name`, and a
 * `<label for>` outside it points to the host's `id`.
 *
 * @part root - The component root.
 * @part input - The masked input.
 * @part helper - Helper or error text.
 * @part label - The label of the field (`label`).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 */
@Component({
  tag: "any-input-mask",
  styleUrl: "input-mask.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class AnyInputMask {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /**
   * The value: the formatted text up to the last typed character (`(555) 123-4567`), or with
   * `unmask` only the typed characters (`5551234567`). Either form can be set.
   */
  @Prop({ mutable: true }) value: string = null;

  /**
   * The mask: `9` a digit, `a` a letter, `*` a letter or a digit, every other character a literal
   * (`\9` is a literal 9), and the tokens after `?` optional. For example `(999) 999-9999`,
   * `99/99/9999` or `aa-9999? x999`.
   */
  @Prop() mask: string = null;

  /**
   * Character shown in the empty places of the mask while the field has the focus. A longer text
   * gives one character per place, such as `mm/dd/yyyy` for `99/99/9999`.
   */
  @Prop() slotChar: string = "_";

  /**
   * Empties the field when it loses the focus with an incomplete mask; `auto-clear="false"` turns it
   * off.
   */
  @Prop({ mutable: true }) autoClear: boolean = true;

  /** `value`, `valueChange` and the form value hold only the typed characters, without the literals. */
  @Prop() unmask: boolean = false;

  /**
   * Id of the native input inside the shadow root. A `<label for>` outside the component points to
   * the host's `id` instead.
   */
  @Prop() inputId: string = `any-input-mask-${inputMaskIds++}`;

  /** Name of the form field the value is submitted under. */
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

  /** Text shown in the empty field without the focus. */
  @Prop() placeholder: string = null;

  /** The `autocomplete` attribute of the input, such as `tel` or `bday`. */
  @Prop() autocomplete: string;

  /** Disables the field. */
  @Prop() disabled: boolean = false;

  /** The value cannot be changed. */
  @Prop() readonly: boolean = false;

  /** The field must be filled before the form is submitted. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the field. */
  @Prop() helperText: string;

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the masked input sections. */
  @Prop() pt?: AnyInputMaskPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px field and a 16px text, so
   * iOS does not zoom in), `desktop` the theme sizes and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the value changes, by typing, a paste, a cut or `autoClear`. */
  @Event() valueChange: EventEmitter<string | null>;

  /** Emitted when the typing fills the last required place of the mask. */
  @Event() aOnComplete: EventEmitter<InputMaskCompleteEvent>;

  /** Emitted when the input receives the focus. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the input loses the focus. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** The typed characters, a prefix of the mask's tokens. */
  @State() raw = "";

  @State() focused = false;

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["autoClear"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  private parsed: ParsedMask = parseMask(null);
  private nativeInput?: HTMLInputElement;
  private isUnstyled = false;
  /** The selection and kind of the edit the browser is about to make (`beforeinput`). */
  private pending: { start: number; end: number; kind: EditKind } | null = null;
  private composing = false;

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("mask")
  maskChanged() {
    this.parsed = parseMask(this.mask);
    this.readValue();
  }

  @Watch("unmask")
  unmaskChanged() {
    this.commit(this.raw, false);
  }

  @Watch("slotChar")
  slotCharChanged() {
    this.showText();
  }

  @Watch("value")
  valueChanged() {
    // the field's own change (commit) is already in the raw characters
    if (this.value === this.valueFor(this.raw) || (!this.value && !this.raw)) return;
    this.readValue();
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
    this.falseAttributes.connect();
    this.deviceModeController.connect();
    this.fieldSlotsController.connect();
  }

  disconnectedCallback() {
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
    this.fieldSlotsController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.parsed = parseMask(this.mask);
    this.readValue();
  }

  componentDidLoad() {
    this.showText();
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
  }

  componentDidRender() {
    this.updateValidity();
  }

  private applyStyles() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  /** The value of the raw characters, as `unmask` says (`null` when nothing is typed). */
  private valueFor(raw: string): string | null {
    if (!raw) return null;
    return this.unmask ? raw : format(this.parsed, raw, this.slotChar, false);
  }

  /**
   * Reads `value` (set by the app) into the raw characters. A value in the other form (raw for a
   * formatted field, formatted for `unmask`) is written back in the field's form, without an event.
   */
  private readValue() {
    const text = this.value ?? "";
    let raw = fit(this.parsed, text);
    if (this.unmask) {
      // typed characters can equal a literal (`IDX` in `ID-***`): read them as typed first
      const typed = fit(this.parsed, text, 0, false);
      if (typed === text) raw = typed;
    }
    if (raw !== this.raw) this.raw = raw;
    const value = this.valueFor(raw);
    // an empty value stays as the app set it ("" or null): both mean nothing typed
    if (value !== this.value && (value !== null || this.value)) this.value = value;
    this.showText();
  }

  /** Stores new raw characters and emits the value when it changed. */
  private commit(raw: string, emit: boolean) {
    const wasComplete = isComplete(this.parsed, this.raw);
    this.raw = raw;
    const value = this.valueFor(raw);
    if (value !== this.value) {
      this.value = value;
      // the form sees the value at once, not after the next render (a submit can follow the typing)
      setFormValue(this.internals, this.name, value, this.disabled);
      this.updateValidity();
      if (emit) this.valueChange.emit(value);
    }
    if (emit && !wasComplete && isComplete(this.parsed, raw)) this.aOnComplete.emit({ value });
    this.showText();
  }

  /** The text of the field: the whole mask while it has the focus or holds a value, else empty. */
  private get text(): string {
    if (!this.parsed.tokenSlots.length) return "";
    return this.focused || this.raw ? format(this.parsed, this.raw, this.slotChar, true) : "";
  }

  /** Writes the text into the native input at once (the browser may have changed it), with the caret. */
  private showText(caret?: number) {
    const input = this.nativeInput;
    if (!input) return;
    const text = this.text;
    if (input.value !== text) input.value = text;
    if (caret != null && this.focused && Build.isBrowser) {
      try {
        input.setSelectionRange(caret, caret);
      } catch {
        // the input is not focusable at the moment
      }
    }
  }

  /** The caret position after the typed characters. */
  private get nextCaret(): number {
    return tokenPosition(this.parsed, Array.from(this.raw).length);
  }

  private onBeforeInput = (event: InputEvent) => {
    const type = event.inputType ?? "";
    // the browser's undo history holds texts the mask drew, not edits it can map
    if (type === "historyUndo" || type === "historyRedo") {
      event.preventDefault();
      return;
    }
    if (this.composing && this.pending) return;
    const input = this.nativeInput;
    const kind: EditKind = type.startsWith("deleteContentBackward") || type.startsWith("deleteWordBackward") || type === "deleteSoftLineBackward" || type === "deleteHardLineBackward"
      ? "backward"
      : type.startsWith("delete")
        ? "forward"
        : "insert";
    this.pending = input ? { start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0, kind } : null;
  };

  private onInput = (event: Event) => {
    if (this.composing || (event as InputEvent).isComposing) return;
    this.reconcile();
  };

  private onCompositionStart = () => {
    this.composing = true;
  };

  private onCompositionEnd = () => {
    this.composing = false;
    this.reconcile();
  };

  /** Maps what the browser changed in the text to the raw characters and draws the text again. */
  private reconcile() {
    const input = this.nativeInput;
    if (!input || this.disabled || this.readonly) return;
    const before = format(this.parsed, this.raw, this.slotChar, true);
    const after = input.value;
    const pending = this.pending;
    this.pending = null;
    if (after === before) return;
    const kind = pending?.kind ?? (after.length < before.length ? "backward" : "insert");
    const anchor = pending ? (pending.start === pending.end && kind === "backward" ? pending.start - 1 : pending.start) : null;
    const change = diffText(before, after, anchor);
    const result = applyEdit(this.parsed, this.raw, change.start, change.end, change.inserted, kind);
    this.commit(result.raw, true);
    this.showText(result.caret);
  }

  private onFocus = (event: FocusEvent) => {
    this.focused = true;
    this.aOnFocus.emit(event);
    if (this.readonly || this.disabled) {
      this.showText();
      return;
    }
    const input = this.nativeInput;
    this.showText();
    if (!input || !Build.isBrowser) return;
    // a complete value is selected (typing replaces it), else the caret goes to the next place
    if (isComplete(this.parsed, this.raw) && Array.from(this.raw).length === this.parsed.tokenSlots.length) {
      input.setSelectionRange(0, input.value.length);
    } else {
      this.showText(this.nextCaret);
    }
  };

  /** A click past the typed characters puts the caret after them: the mask has no gaps. */
  private onClick = () => {
    const input = this.nativeInput;
    if (!input || !this.focused || this.readonly) return;
    const caret = this.nextCaret;
    if (input.selectionStart === input.selectionEnd && (input.selectionStart ?? 0) > caret) {
      input.setSelectionRange(caret, caret);
    }
  };

  private onBlur = (event: FocusEvent) => {
    this.focused = false;
    this.composing = false;
    this.pending = null;
    if (this.autoClear && this.raw && !isComplete(this.parsed, this.raw) && !this.readonly && !this.disabled) {
      this.commit("", true);
    }
    this.showText();
    this.aOnBlur.emit(event);
  };

  /**
   * Hands the constraints to the form: `required` without a value, and an incomplete mask (with
   * `autoClear` off, or set by the app) as not matching the format, with the browser's own messages.
   */
  private updateValidity() {
    const internals = this.internals;
    if (!Build.isBrowser || typeof internals?.setValidity !== "function") return;
    const anchor = this.nativeInput ?? undefined;
    if (this.disabled) {
      internals.setValidity({});
    } else if (this.required && !this.raw) {
      internals.setValidity({ valueMissing: true }, nativeValidationMessage("valueMissing"), anchor);
    } else if (this.raw && !isComplete(this.parsed, this.raw)) {
      internals.setValidity({ patternMismatch: true }, nativeValidationMessage("patternMismatch"), anchor);
    } else {
      internals.setValidity({});
    }
  }

  /** An all-digit mask opens the numeric keyboard. */
  private get keyboard(): string {
    const { slots, tokenSlots } = this.parsed;
    const digitsOnly = tokenSlots.every((index) => !(slots[index] as MaskToken).test.test("a"));
    return tokenSlots.length && digitsOnly ? "numeric" : "text";
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        raw: this.raw,
        complete: isComplete(this.parsed, this.raw),
        focused: this.focused,
        disabled: this.disabled,
        readonly: this.readonly,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) => splitPT(getPT("inputMask", name, this.pt, ptContext, globalPT));
    const rootPT = section("root");
    const inputPT = section("input");
    const helperPT = section("helper");
    const label = {
      label: this.label,
      floatLabel: this.floatLabel,
      htmlFor: this.inputId,
      pt: section("label"),
      focus: () => this.nativeInput?.focus(),
    };
    const helperId = `${this.inputId}-helper`;

    setFormValue(this.internals, this.name, this.value, this.disabled);

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-element any-component any-input-mask",
            this.disabled && "any-disabled",
            this.styleClass,
            rootPT.class,
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          {renderStaticLabel(label)}
          <div
            class={classNames(
              "any-field-row",
              fieldClasses({ label: this.label, floatLabel: this.floatLabel, animation: this.floatLabelAnimation, slots: this.fieldSlots, filled: !!this.raw }),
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
              type="text"
              class={classNames(
                "any-inputtext any-corner-all any-input-mask-input any-field-control",
                this.raw && "any-filled",
                this.invalid && "any-invalid",
                inputPT.class,
              )}
              style={inputPT.style}
              // the server renders the text; in the browser only showText() writes it, because a
              // render that set it while an input method composes would end the composition
              value={Build.isBrowser ? undefined : this.text}
              placeholder={this.placeholder}
              disabled={this.disabled}
              readOnly={this.readonly}
              required={this.required}
              autocomplete={this.autocomplete}
              inputMode={this.keyboard}
              // the mask decides what fits: no spelling or capital fix-ups
              autocapitalize="off"
              autoCorrect="off"
              spellcheck={false}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={this.helperText ? helperId : undefined}
              aria-label={inputPT.attrs?.["aria-label"] ?? (this.label ? undefined : this.externalLabel)}
              onBeforeInput={this.onBeforeInput}
              onInput={this.onInput}
              onCompositionstart={this.onCompositionStart}
              onCompositionend={this.onCompositionEnd}
              onFocus={this.onFocus}
              onBlur={this.onBlur}
              onClick={this.onClick}
            />
            {renderFieldSlot("fieldEnd", this.fieldSlots, section("fieldEnd"))}
          </div>
          {this.helperText && (
            <small
              {...helperPT.attrs}
              part={classNames("helper", helperPT.part)}
              id={helperId}
              class={classNames(
                // the shared helper text of the input skin (input-text.scss)
                "any-input-text-helper any-input-mask-helper",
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
