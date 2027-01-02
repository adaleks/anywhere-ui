import {
  Component,
  Host,
  h,
  Element,
  Prop,
  Watch,
  Method,
  Event,
  EventEmitter,
  State,
  AttachInternals,
} from "@stencil/core";
import {
  Attributes,
  externalLabelText,
  inheritAttributes,
  raf,
  setFormValidity,
  setFormValue,
} from "../../utils/helpers";
import { fieldClasses, floatLabelVariant, renderFloatLabel } from "../../utils/form-field";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import { TextareaChangeEventDetail } from "./input-textarea-interface";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import type { AnyInputTextareaPassThroughOptions } from "./input-textarea-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

/** Detail of the InputTextarea `aOnResize` event. */
export interface TextareaResizeEvent {
  /** The textarea's new height in pixels. */
  inputHeight: number;
  /** The textarea's new width in pixels. */
  inputWidth: number;
}

/**
 * The InputTextarea component is a wrapper to the HTML textarea element with custom styling and additional functionality.
 * The native textarea lives in the shadow root: the component is a form-associated custom element
 * that submits its value under `name`, and a `<label for>` outside it points to the host's `id`.
 *
 * @part root - The component root.
 * @part wrapper - The textarea wrapper.
 * @part label - The label.
 * @part textarea - The native textarea.
 */
@Component({
  tag: "any-input-textarea",
  styleUrl: "input-textarea.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class InputTextarea {
  private nativeInput?: HTMLTextAreaElement;
  private inheritedAttributes: Attributes = {};
  private resizeOb: ResizeObserver;
  private isUnstyled = false;

  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  /**
   * Id of the native textarea inside the shadow root, which the label of the `label` prop points
   * to. A `<label for>` outside the component points to the host's `id` instead.
   */
  @Prop() inputId: string = `any-input-textarea-${textareaIds++}`;

  /**
   * Name of the textarea: the form field the value is submitted under.
   */
  @Prop() name: string = this.inputId;

  /**
   * Label of the input text
   */
  @Prop() label: string = null;

  /**
   * When present, textarea size changes as being typed.
   */
  @Prop() autoResize: boolean = false;

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /**
   * When present, it specifies that the element value cannot be changed
   */
  @Prop() readonly: boolean = false;

  /** When present, it specifies that the textarea is required. */
  @Prop() required: boolean = false;

  /** Marks the textarea as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the textarea. */
  @Prop() helperText: string;

  /**
   * Default text to display when no value in input textarea
   */
  @Prop() placeholder: string = null;

  /**
   * If `true`, the element will have its spelling and grammar checked.
   */
  @Prop() spellcheck = false;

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

  /**
   * The visible width of the text control, in average character widths. If it is specified, it must be a positive integer.
   */
  @Prop() cols?: number;

  /**
   * The number of visible text lines for the control.
   */
  @Prop() rows?: number;
  /**
   * Indicates how the control wraps text.
   */
  @Prop() wrap?: "hard" | "soft" | "off";

  /**
   * Indicates whether and how the text value should be automatically capitalized as it is entered/edited by the user.
   * Available options: `"off"`, `"none"`, `"on"`, `"sentences"`, `"words"`, `"characters"`.
   */
  @Prop() autocapitalize = "none";

  /**
   * The class of input wrapper element
   */
  @Prop() inputWrapperClass: string = null;

  /**
   * Pass Through options for the input textarea sections.
   */
  @Prop() pt?: AnyInputTextareaPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch
   * target and 16px text, which keeps iOS from zooming into the textarea),
   * `desktop` the theme sizes and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  /**
   * The value of the textarea.
   */
  @Prop({ mutable: true }) value?: string | null = "";

  /**
   * Emitted when the input loses focus.
   */
  @Event() aOnBlur!: EventEmitter<FocusEvent>;

  /**
   * Emitted when the input has focus.
   */
  @Event() aOnFocus!: EventEmitter<FocusEvent>;

  /**
   * Emitted when the input has resized.
   */
  @Event() aOnResize!: EventEmitter<TextareaResizeEvent>;

  /**
   * Emitted when a keyboard input occurred.
   */
  @Event() aOnInput!: EventEmitter<InputEvent>;

  /**
   * Emitted when the input value has changed.
   */
  @Event() valueChange!: EventEmitter<TextareaChangeEventDetail>;

  @Watch("value")
  valueChanged() {
    const nativeInput = this.nativeInput;
    const value = this.getValue();
    // // only update if model and view differ
    if (nativeInput.value !== this.value) {
      nativeInput.value = this.value;
    }

    if (this.autoResize) {
      this.resize();
    }
    this.valueChange.emit({ value });
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.inheritedAttributes = inheritAttributes(this.element, ["title"]);
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.applyStyles();
  }

  private applyStyles() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidRender() {
    setFormValidity(this.internals, this.nativeInput);
  }

  componentDidLoad() {
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
    const nativeTextarea = this.nativeInput;
    // ResizeObserver is not available in every environment (older browsers, spec tests)
    if (typeof ResizeObserver !== "undefined" && nativeTextarea) {
      this.resizeOb = new ResizeObserver((entries) => {
        // since we are observing only a single element, so we access the first element in entries array
        let rect = entries[0].contentRect;

        // current width & height
        let width = rect.width;
        let height = rect.height;

        this.aOnResize.emit({ inputHeight: height, inputWidth: width });
      });
      this.resizeOb.observe(nativeTextarea);
    }

    if (this.autoResize) raf(() => this.resize());
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.resizeOb?.disconnect();
  }

  /**
   * Sets focus on the native `textarea` in `ion-textarea`. Use this method instead of the global
   * `textarea.focus()`.
   */
  @Method()
  async setFocus() {
    if (this.nativeInput) {
      this.nativeInput.focus();
    }
  }

  /**
   * Sets blur on the native `textarea` in `ion-textarea`. Use this method instead of the global
   * `textarea.blur()`.
   * @internal
   */
  @Method()
  async setBlur() {
    if (this.nativeInput) {
      this.nativeInput.blur();
    }
  }

  /** Returns the native `<textarea>` element used under the hood. */
  @Method()
  getNativeElement(): Promise<HTMLTextAreaElement> {
    return Promise.resolve(this.nativeInput!);
  }

  private getValue(): string {
    return this.value || "";
  }

  resize() {
    const nativeInput = this.nativeInput;

    nativeInput.style.height = "auto";
    nativeInput.style.height = nativeInput.scrollHeight + "px";

    if (
      parseFloat(nativeInput.style.height) >=
      parseFloat(nativeInput.style.maxHeight)
    ) {
      nativeInput.style.overflowY = "scroll";
      nativeInput.style.height = nativeInput.style.maxHeight;
    } else {
      nativeInput.style.overflow = "hidden";
    }
  }

  private onInput = (ev: Event) => {
    if (this.nativeInput) {
      this.value = this.nativeInput.value;
    }
    // this.emitStyle();
    this.aOnInput.emit(ev as InputEvent);
  };

  private onFocus = (ev: FocusEvent) => {
    this.aOnFocus.emit(ev);
  };

  private onBlur = (ev: FocusEvent) => {
    this.aOnBlur.emit(ev);
  };

  render() {
    const labelId = this.inputId + "-lbl";
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        disabled: this.disabled,
        readonly: this.readonly,
        autoResize: this.autoResize,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("input-textarea", "root", this.pt, ptContext, globalPT)
    );
    const wrapperPT = splitPT(
      getPT("input-textarea", "wrapper", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("input-textarea", "label", this.pt, ptContext, globalPT)
    );
    const textareaPT = splitPT(
      getPT("input-textarea", "textarea", this.pt, ptContext, globalPT)
    );
    setFormValue(this.internals, this.name, this.value, this.disabled);

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames("any-element", this.styleClass, rootPT.class)}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div
            {...wrapperPT.attrs}
            part={classNames("wrapper", wrapperPT.part)}
            class={classNames(
              fieldClasses({ label: this.label, floatLabel: this.floatLabel, animation: this.floatLabelAnimation, filled: !!this.value }),
              this.inputWrapperClass,
              wrapperPT.class
            )}
            style={wrapperPT.style}
          >
            {this.label && !floatLabelVariant(this.floatLabel) && (
              <label
                {...labelPT.attrs}
                part={classNames("label", labelPT.part)}
                class={labelPT.class}
                style={labelPT.style}
                htmlFor={this.inputId}
              >
                {this.label}
              </label>
            )}
            {renderFloatLabel({ label: this.label, floatLabel: this.floatLabel, id: labelId, htmlFor: this.inputId, pt: labelPT })}
            <textarea
              {...textareaPT.attrs}
              part={classNames("textarea", textareaPT.part)}
              class={classNames(
                "any-inputtextarea any-inputtext any-component any-corner-all any-field-control",
                this.autoResize && "any-inputtextarea-resizable",
                this.value && "any-filled",
                this.invalid && "any-invalid",
                textareaPT.class
              )}
              style={textareaPT.style}
              aria-labelledby={this.label ? labelId : null}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
              aria-label={textareaPT.attrs?.["aria-label"] ?? (this.label ? undefined : this.externalLabel)}
              required={this.required}
              ref={(el) => (this.nativeInput = el)}
              autoCapitalize={this.autocapitalize}
              // autoFocus={this.autofocus}
              // enterKeyHint={this.enterkeyhint}
              // inputMode={this.inputmode}
              disabled={this.disabled}
              // maxLength={this.maxlength}
              // minLength={this.minlength}
              id={this.inputId}
              name={this.name}
              placeholder={this.placeholder || ""}
              readOnly={this.readonly}
              // required={this.required}
              spellcheck={this.spellcheck}
              cols={this.cols}
              rows={this.rows}
              wrap={this.wrap}
              onInput={this.onInput}
              onBlur={this.onBlur}
              onFocus={this.onFocus}
              // onKeyDown={this.onKeyDown}
              {...this.inheritedAttributes}
            >
              {this.value}
            </textarea>
          </div>
          {this.helperText && (
            <small
              id={`${this.inputId}-helper`}
              class={classNames("any-input-textarea-helper", this.invalid && "any-invalid-helper")}
            >
              {this.helperText}
            </small>
          )}
        </div>
      </Host>
    );
  }
}

let textareaIds = 0;
