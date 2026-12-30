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
import type { AnyInputOtpPassThroughOptions } from "./input-otp-pt";
import { externalLabelText, nativeValidationMessage, setFormValue } from "../../utils/helpers";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import { TranslationKeys } from "../../utils/translation-keys";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";

/** Detail of `aOnComplete`: the code once every cell is filled. */
export interface InputOtpCompleteEvent {
  /** The code. */
  value: string;
}

let inputOtpIds = 0;

/**
 * InputOtp takes a one-time code, such as a sign-in or verification code: `length` cells of one
 * character each that act as one form control. Typing moves to the next cell and Backspace back;
 * the arrow keys, Home and End move between the cells; a paste, or the code a phone offers from a
 * text message (`autocomplete="one-time-code"` on the first cell), fills every cell at once.
 * `integerOnly` takes digits only and opens the number pad, and `mask` shows dots instead of the
 * characters.
 *
 * The cells have no gaps: a cell after the typed characters passes the focus to the first empty
 * one, and removing a character moves the ones after it back. `value` is the code; a code shorter
 * than `length` is reported to the form as not matching the format.
 *
 * It is a form-associated custom element: inside a `<form>` it submits the code under `name`, and a
 * `<label for>` outside it points to the host's `id` (it names the group and focuses the first empty
 * cell).
 *
 * @part root - The group of cells.
 * @part cell - Every cell, a native input for one character.
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-input-otp",
  styleUrl: "input-otp.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class AnyInputOtp {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** The code, up to `length` characters. */
  @Prop({ mutable: true }) value: string = null;

  /** The number of cells. */
  @Prop() length: number = 4;

  /** Takes digits only and opens the number pad on phones. */
  @Prop() integerOnly: boolean = false;

  /** Shows dots instead of the characters. */
  @Prop() mask: boolean = false;

  /** Name of the form field the code is submitted under. */
  @Prop() name: string = `any-input-otp-${inputOtpIds++}`;

  /**
   * The `autocomplete` attribute of the first cell. `one-time-code` lets the phone offer the code
   * from a text message.
   */
  @Prop() autocomplete: string = "one-time-code";

  /** Disables every cell. */
  @Prop() disabled: boolean = false;

  /** The code cannot be changed; the cells still take the focus. */
  @Prop() readonly: boolean = false;

  /** The code must be filled in before the form is submitted. */
  @Prop() required: boolean = false;

  /** Marks the code as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the cells. */
  @Prop() helperText: string;

  /**
   * Accessible label of each cell; `{0}` is its position and `{1}` the length. Defaults to the
   * `otpCharacter` translation ("Character 1 of 6").
   */
  @Prop() cellLabel: string;

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the code input sections. */
  @Prop() pt?: AnyInputOtpPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses larger cells (3rem, above the 44px touch target),
   * `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the code changes. */
  @Event() valueChange: EventEmitter<string | null>;

  /** Emitted when the typing or a paste fills the last cell. */
  @Event() aOnComplete: EventEmitter<InputOtpCompleteEvent>;

  /** Emitted when the focus enters the cells. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the focus leaves the cells. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** The typed characters, one per cell from the first (no gaps). */
  @State() chars = "";

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element,
  );

  private cells: HTMLInputElement[] = [];
  private root?: HTMLElement;
  private isUnstyled = false;
  /** The cell an input method is composing in. */
  private composingCell: number | null = null;
  /** The focus is in one of the cells. */
  private hasFocus = false;

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("value")
  valueChanged() {
    // the field's own change (commit) is already in the characters
    if (this.value === this.valueFor(this.chars) || (!this.value && !this.chars)) return;
    this.readValue();
  }

  @Watch("length")
  @Watch("integerOnly")
  formatChanged() {
    this.readValue(this.chars);
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.applyStyles();
  }

  /** Returns the first cell's native `<input>` element. */
  @Method()
  async getNativeElement(): Promise<HTMLInputElement | null> {
    return this.cells[0] ?? null;
  }

  /** Moves the focus to the first empty cell (the last one when the code is complete). */
  @Method()
  async setFocus(): Promise<void> {
    if (this.disabled) return;
    this.focusCell(this.nextCell);
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.readValue();
  }

  componentDidLoad() {
    this.showCells();
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
  }

  componentDidRender() {
    this.updateValidity();
  }

  private applyStyles() {
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }

  private get size(): number {
    const length = Math.floor(Number(this.length));
    return Number.isFinite(length) && length > 0 ? Math.min(length, 32) : 4;
  }

  /** The characters of `text` a cell takes: digits with `integerOnly`, else anything but spaces. */
  private accepted(text: string): string {
    const test = this.integerOnly ? /^[0-9]$/ : /^\S$/u;
    return Array.from(text ?? "")
      .filter((char) => test.test(char))
      .join("");
  }

  private valueFor(chars: string): string | null {
    return chars || null;
  }

  /** The cell after the typed characters (the last one when the code is complete). */
  private get nextCell(): number {
    return Math.min(Array.from(this.chars).length, this.size - 1);
  }

  /**
   * Reads `value` (set by the app) into the cells: characters a cell does not take are left out and
   * the code is cut to `length`, written back without an event. An empty value stays as set.
   */
  private readValue(text: string = this.value ?? "") {
    const chars = Array.from(this.accepted(text)).slice(0, this.size).join("");
    if (chars !== this.chars) this.chars = chars;
    const value = this.valueFor(chars);
    if (value !== this.value && (value !== null || this.value)) this.value = value;
    this.showCells();
  }

  /** Stores new characters and emits the code when it changed. */
  private commit(chars: string) {
    const size = this.size;
    const wasComplete = Array.from(this.chars).length === size;
    this.chars = chars;
    const value = this.valueFor(chars);
    if (value !== this.value) {
      this.value = value;
      // the form sees the code at once, not after the next render (a submit can follow the typing)
      setFormValue(this.internals, this.name, value, this.disabled);
      this.updateValidity();
      this.valueChange.emit(value);
    }
    if (!wasComplete && Array.from(chars).length === size) this.aOnComplete.emit({ value });
    this.showCells();
  }

  /** Writes every cell's character (in the browser only this does: see `render()`). */
  private showCells() {
    const chars = Array.from(this.chars);
    this.cells.forEach((cell, index) => {
      if (!cell || index === this.composingCell) return;
      const text = chars[index] ?? "";
      if (cell.value !== text) cell.value = text;
    });
  }

  private focusCell(index: number) {
    const cell = this.cells[Math.max(0, Math.min(index, this.size - 1))];
    if (!cell) return;
    cell.focus();
    if (Build.isBrowser) cell.select();
  }

  /** Removes the character of cell `index`; the ones after it move back. */
  private removeAt(index: number) {
    const chars = Array.from(this.chars);
    if (index < 0 || index >= chars.length) return;
    chars.splice(index, 1);
    this.commit(chars.join(""));
  }

  private onCellFocus(index: number) {
    // no gaps: a cell after the typed characters passes the focus to the first empty one
    if (index > this.nextCell && !this.readonly) {
      this.focusCell(this.nextCell);
      return;
    }
    // typing replaces the cell's character
    if (Build.isBrowser) this.cells[index]?.select();
  }

  private onCellInput(index: number, event: Event) {
    if (this.composingCell === index || (event as InputEvent).isComposing) return;
    // the same character typed over a selected cell changes nothing but still moves on
    this.takeCell(index, (event as InputEvent).inputType === "insertText");
  }

  /** Maps what the browser put into a cell (a key, a paste, an input method, an autofill) to the code. */
  private takeCell(index: number, typed = false) {
    const cell = this.cells[index];
    if (!cell || this.disabled || this.readonly) return;
    const chars = Array.from(this.chars);
    const old = chars[index] ?? "";
    let text = cell.value;
    if (text === old) {
      if (typed && old) this.focusCell(index + 1);
      return;
    }
    if (!text) {
      // a phone keyboard's Backspace emptied the cell
      this.removeAt(index);
      this.focusCell(index - 1);
      return;
    }
    // a key typed next to the cell's character replaces it
    if (old && Array.from(text).length > 1) {
      if (text.startsWith(old)) text = text.slice(old.length);
      else if (text.endsWith(old)) text = text.slice(0, text.length - old.length);
    }
    const taken = Array.from(this.accepted(text));
    if (!taken.length) {
      this.showCells();
      return;
    }
    const start = Math.min(index, chars.length);
    chars.splice(start, taken.length, ...taken);
    this.commit(chars.slice(0, this.size).join(""));
    this.focusCell(start + taken.length);
  }

  private onCellKeyDown(index: number, event: KeyboardEvent) {
    const rtl = Build.isBrowser && this.root ? getComputedStyle(this.root).direction === "rtl" : false;
    const editable = !this.disabled && !this.readonly;
    switch (event.key) {
      case "Backspace":
        if (!editable) return;
        event.preventDefault();
        if (index < Array.from(this.chars).length) {
          this.removeAt(index);
          this.focusCell(index - 1);
        } else if (index > 0) {
          this.removeAt(index - 1);
          this.focusCell(index - 1);
        }
        return;
      case "Delete":
        if (!editable) return;
        event.preventDefault();
        this.removeAt(index);
        this.focusCell(index);
        return;
      case "ArrowLeft":
      case "ArrowRight": {
        event.preventDefault();
        const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
        this.focusCell(Math.min(index + step, this.nextCell));
        return;
      }
      case "Home":
        event.preventDefault();
        this.focusCell(0);
        return;
      case "End":
        event.preventDefault();
        this.focusCell(this.nextCell);
        return;
      case "Enter":
        // a field inside a shadow root does not submit the outer form by itself
        if (this.internals?.form && typeof this.internals.form.requestSubmit === "function") {
          event.preventDefault();
          this.internals.form.requestSubmit();
        }
        return;
    }
  }

  private onCompositionStart(index: number) {
    this.composingCell = index;
  }

  private onCompositionEnd(index: number) {
    this.composingCell = null;
    this.takeCell(index);
  }

  /**
   * The focus moved into the cells from outside. Tracked as a state, not by `relatedTarget`: when a
   * cell passes the focus on from its own focus event, Chrome drops that cell's focusin and only the
   * next cell's arrives, with the first cell as its `relatedTarget`.
   */
  private onFocusIn = (event: FocusEvent) => {
    if (this.hasFocus) return;
    this.hasFocus = true;
    this.aOnFocus.emit(event);
  };

  /** The focus left the cells (not a move between them). */
  private onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && this.root?.contains(next)) return;
    this.hasFocus = false;
    this.composingCell = null;
    this.showCells();
    this.aOnBlur.emit(event);
  };

  /**
   * Hands the constraints to the form: `required` without a code, and a code shorter than `length`
   * as not matching the format, with the browser's own messages.
   */
  private updateValidity() {
    const internals = this.internals;
    if (!Build.isBrowser || typeof internals?.setValidity !== "function") return;
    const count = Array.from(this.chars).length;
    const anchor = this.cells[this.nextCell] ?? undefined;
    if (this.disabled) {
      internals.setValidity({});
    } else if (this.required && !count) {
      internals.setValidity({ valueMissing: true }, nativeValidationMessage("valueMissing"), anchor);
    } else if (count && count < this.size) {
      internals.setValidity({ patternMismatch: true }, nativeValidationMessage("patternMismatch"), anchor);
    } else {
      internals.setValidity({});
    }
  }

  private cellName(index: number): string {
    const label = this.cellLabel ?? config.get("translations", {})?.[TranslationKeys.OTP_CHARACTER] ?? "Character {0} of {1}";
    return String(label)
      .replace("{0}", String(index + 1))
      .replace("{1}", String(this.size));
  }

  render() {
    const size = this.size;
    const chars = Array.from(this.chars);
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        complete: chars.length === size,
        disabled: this.disabled,
        readonly: this.readonly,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) => splitPT(getPT("inputOtp", name, this.pt, ptContext, globalPT));
    const rootPT = section("root");
    const cellPT = section("cell");
    const helperPT = section("helper");
    const helperId = `${this.name}-helper`;
    this.cells.length = size;

    setFormValue(this.internals, this.name, this.value, this.disabled);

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
          role="group"
          aria-label={rootPT.attrs?.["aria-label"] ?? this.externalLabel}
          class={classNames(
            "any-element any-component any-input-otp",
            this.disabled && "any-disabled",
            this.styleClass,
            rootPT.class,
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div class="any-input-otp-cells">
            {Array.from({ length: size }, (_, index) => (
              <input
                {...cellPT.attrs}
                part={classNames("cell", cellPT.part)}
                ref={(el) => (this.cells[index] = el as HTMLInputElement)}
                type={this.mask ? "password" : "text"}
                // one character wide where no style sets the width (unstyled)
                size={1}
                class={classNames(
                  "any-inputtext any-corner-all any-input-otp-cell",
                  chars[index] && "any-filled",
                  this.invalid && "any-invalid",
                  cellPT.class,
                )}
                style={cellPT.style}
                // the server renders the characters; in the browser only showCells() writes them,
                // because a render that set one while an input method composes would end it
                value={Build.isBrowser ? undefined : chars[index] ?? ""}
                disabled={this.disabled}
                readOnly={this.readonly}
                required={this.required && index === 0}
                autocomplete={index === 0 ? this.autocomplete : "off"}
                inputMode={this.integerOnly ? "numeric" : "text"}
                autocapitalize="off"
                autoCorrect="off"
                spellcheck={false}
                aria-label={this.cellName(index)}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? helperId : undefined}
                onFocus={() => this.onCellFocus(index)}
                onInput={(event) => this.onCellInput(index, event)}
                onKeyDown={(event) => this.onCellKeyDown(index, event)}
                onCompositionstart={() => this.onCompositionStart(index)}
                onCompositionend={() => this.onCompositionEnd(index)}
              />
            ))}
          </div>
          {this.helperText && (
            <small
              {...helperPT.attrs}
              part={classNames("helper", helperPT.part)}
              id={helperId}
              class={classNames(
                // the shared helper text of the input skin (input-text.scss)
                "any-input-text-helper any-input-otp-helper",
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
