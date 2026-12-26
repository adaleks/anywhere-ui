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
import { setFormValue } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnySliderPassThroughOptions } from "./slider-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { emitRenamed } from "../../utils/events";

const sliderIds = { current: 0 };

export interface SliderChangeEvent {
  /** The new value: a number, or `[start, end]` with `range`. */
  value: number | number[];
  /** The pointer or key event that caused the change. */
  originalEvent: Event;
}

/**
 * Slider picks a number, or a range with two handles, by dragging, clicking
 * the track or using the keyboard.
 *
 * @part root - The slider host wrapper.
 * @part track - The full track.
 * @part range - The filled part of the track.
 * @part handle - Each draggable handle.
 * @part tooltip - The value label of a handle.
 * @part tick - Each tick mark.
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-slider",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "slider.scss",
  shadow: true,
})
export class AnySlider {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** Selected value: a number, or `[start, end]` when `range` is set. */
  @Prop({ mutable: true }) value: number | number[] = null;

  /** Smallest value. */
  @Prop() min: number = 0;

  /** Largest value. */
  @Prop() max: number = 100;

  /** Step between values; decimals such as `0.1` are supported. */
  @Prop() step: number = 1;

  /** Selects a range with two handles that cannot cross. */
  @Prop() range: boolean = false;

  /** Orientation of the slider. A vertical slider is `12rem` high unless styled. */
  @Prop() orientation: "horizontal" | "vertical" = "horizontal";

  /** When the value label above a handle is shown. */
  @Prop() tooltip: "none" | "active" | "always" = "none";

  /** Draws a tick at every step (up to 50 ticks). */
  @Prop() showTicks: boolean = false;

  /** Formats the value for the tooltip and `aria-valuetext`. */
  @Prop() valueFormat: (value: number) => string = null;

  /** Id of the first handle, used by labels and `aria-describedby`. */
  @Prop() inputId: string = `any-sl-${sliderIds.current++}`;

  /** Form field name of the hidden input. */
  @Prop() name: string = this.inputId;

  /** Disables the slider: no focus, dragging, clicks, keys or `setFocus()`. */
  @Prop() disabled: boolean = false;

  /** Keeps the handles focusable but the value cannot change. */
  @Prop() readonly: boolean = false;

  /** Marks the field as required. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the slider. */
  @Prop() helperText: string;

  /** Accessible name of the slider; range handles add "start" and "end". */
  @Prop() ariaLabel: string = null;

  /** Id of the element that labels the slider. */
  @Prop() ariaLabelledBy: string = null;

  /** Inline style of the slider. */
  @Prop() anyStyle: any = null;

  /** Style class of the slider. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the slider sections. */
  @Prop() pt?: AnySliderPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a larger handle with a 44px hit area, a 44px tall row and, unless `tooltip` is set, a value bubble above the finger while dragging),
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

  /** Emitted on every change while dragging, clicking or using the keyboard. */
  @Event() valueChange: EventEmitter<SliderChangeEvent>;

  /** Emitted once when a drag or a key press ends. */
  @Event() aOnSlideEnd: EventEmitter<SliderChangeEvent>;

  /**
   * Deprecated name of `aOnSlideEnd`, emitted with it until 1.0.0.
   * @deprecated Use `aOnSlideEnd`; this name is removed in 1.0.0.
   */
  @Event() slideEnd: EventEmitter<SliderChangeEvent>;

  /** Emitted when a handle receives focus. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when a handle loses focus. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** Handle being dragged, or -1. */
  @State() dragging: number = -1;

  /** Handle that has focus, or -1. */
  @State() focused: number = -1;

  private isUnstyled = false;
  private track: HTMLElement;
  private handles: HTMLElement[] = [];
  private dragStartValue: number[] = null;

  connectedCallback() {
    this.deviceModeController.connect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  disconnectedCallback() {
    this.dragging = -1;
    this.deviceModeController.disconnect();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Moves focus to the first handle. */
  @Method()
  async setFocus(): Promise<void> {
    if (!this.disabled) this.handles[0]?.focus();
  }

  private get bounds(): [number, number] {
    const min = Number.isFinite(Number(this.min)) ? Number(this.min) : 0;
    const max = Number.isFinite(Number(this.max)) ? Number(this.max) : 100;
    return max > min ? [min, max] : [min, min + 1];
  }

  private get stepSize(): number {
    const step = Number(this.step);
    return step > 0 ? step : 1;
  }

  private get decimals(): number {
    const text = String(this.stepSize);
    if (text.includes("e-")) return Number(text.split("e-")[1]);
    return text.includes(".") ? text.split(".")[1].length : 0;
  }

  /** Clamps a number to the bounds and snaps it to the step. */
  private snap(value: number): number {
    const [min, max] = this.bounds;
    const step = this.stepSize;
    const clamped = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
    const snapped = Math.round((clamped - min) / step) * step + min;
    return Number(Math.min(max, snapped).toFixed(this.decimals));
  }

  /** The current value as one or two numbers within the bounds. */
  private get values(): number[] {
    const [min, max] = this.bounds;
    if (this.range) {
      const raw = Array.isArray(this.value) ? this.value : [min, max];
      const start = this.snap(Number(raw[0] ?? min));
      const end = this.snap(Number(raw[1] ?? max));
      return start <= end ? [start, end] : [end, start];
    }
    const single = Array.isArray(this.value) ? this.value[0] : this.value;
    return [this.snap(single === null || single === undefined ? min : Number(single))];
  }

  private percent(value: number): number {
    const [min, max] = this.bounds;
    return ((value - min) / (max - min)) * 100;
  }

  private format(value: number): string {
    if (this.valueFormat) {
      try {
        return String(this.valueFormat(value));
      } catch {
        // Fall back to the plain number when a formatter throws.
      }
    }
    return String(value);
  }

  private get vertical(): boolean {
    return this.orientation === "vertical";
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  /** Sets handle `index` to `next`, keeps the handles apart and emits. */
  private update(index: number, next: number, event: Event): boolean {
    const values = [...this.values];
    let value = this.snap(next);
    if (this.range) {
      value = index === 0 ? Math.min(value, values[1]) : Math.max(value, values[0]);
    }
    if (values[index] === value) return false;
    values[index] = value;
    const result = this.range ? values : values[0];
    this.value = result;
    this.valueChange.emit({ value: result, originalEvent: event });
    return true;
  }

  private valueFromPointer(event: PointerEvent): number {
    const rect = this.track.getBoundingClientRect();
    const [min, max] = this.bounds;
    const ratio = this.vertical
      ? (rect.bottom - event.clientY) / (rect.height || 1)
      : (event.clientX - rect.left) / (rect.width || 1);
    return min + Math.min(1, Math.max(0, ratio)) * (max - min);
  }

  private nearestHandle(value: number): number {
    if (!this.range) return 0;
    const [start, end] = this.values;
    if (start === end) return value > end ? 1 : 0;
    return Math.abs(value - start) <= Math.abs(value - end) ? 0 : 1;
  }

  private onPointerDown = (event: PointerEvent) => {
    if (this.locked || event.button > 0) return;
    const handleIndex = this.handles.indexOf(event.target as HTMLElement);
    const value = this.valueFromPointer(event);
    const index = handleIndex >= 0 ? handleIndex : this.nearestHandle(value);
    event.preventDefault();
    this.dragStartValue = [...this.values];
    this.dragging = index;
    this.handles[index]?.focus();
    try {
      this.track.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic events in tests have no active pointer to capture.
    }
    if (handleIndex < 0) this.update(index, value, event);
  };

  private onPointerMove = (event: PointerEvent) => {
    if (this.dragging < 0 || this.locked) return;
    this.update(this.dragging, this.valueFromPointer(event), event);
  };

  private onPointerUp = (event: PointerEvent) => {
    if (this.dragging < 0) return;
    this.dragging = -1;
    try {
      this.track.releasePointerCapture?.(event.pointerId);
    } catch {
      // Nothing to release.
    }
    const changed = this.dragStartValue?.join() !== this.values.join();
    this.dragStartValue = null;
    if (changed) emitRenamed(this.aOnSlideEnd, this.slideEnd, { value: this.value as any, originalEvent: event });
  };

  private onKeyDown(event: KeyboardEvent, index: number) {
    if (this.disabled) return;
    const [min, max] = this.bounds;
    const step = this.stepSize;
    const page = Math.max(step, Math.round((max - min) / 10 / step) * step);
    const current = this.values[index];
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = current + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = current - step;
        break;
      case "PageUp":
        next = current + page;
        break;
      case "PageDown":
        next = current - page;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (this.readonly) return;
    if (this.update(index, next, event)) {
      emitRenamed(this.aOnSlideEnd, this.slideEnd, { value: this.value as any, originalEvent: event });
    }
  }

  private ticks(): number[] {
    if (!this.showTicks) return [];
    const [min, max] = this.bounds;
    const count = Math.floor((max - min) / this.stepSize);
    if (count > 50) return [];
    return Array.from({ length: count + 1 }, (_, index) => this.snap(min + index * this.stepSize));
  }

  private handleLabel(index: number): string {
    if (!this.range) return this.ariaLabel || undefined;
    const base = this.ariaLabel || "Range";
    return `${base} ${index === 0 ? "start" : "end"}`;
  }

  render() {
    const values = this.values;
    const [min, max] = this.bounds;
    const vertical = this.vertical;
    const helperId = this.helperText ? `${this.inputId}-helper` : undefined;
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        invalid: this.invalid,
        dragging: this.dragging >= 0,
        value: this.value,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string, state: Record<string, unknown> = {}) =>
      splitPT(
        getPT("slider", name, this.pt, { ...ptContext, state: { ...ptContext.state, ...state } }, globalPT)
      );
    const rootPT = section("root");
    const trackPT = section("track");
    const rangePT = section("range");
    const helperPT = section("helper");
    const start = this.range ? this.percent(values[0]) : 0;
    const end = this.percent(this.range ? values[1] : values[0]);
    const rangeStyle = vertical
      ? { bottom: `${start}%`, height: `${end - start}%` }
      : { left: `${start}%`, width: `${end - start}%` };

    setFormValue(this.internals, this.name, values.join(","), this.disabled);

    return (
      <Host
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-slider any-component",
            vertical ? "any-slider-vertical" : "any-slider-horizontal",
            this.range && "any-slider-range-mode",
            this.dragging >= 0 && "any-slider-dragging",
            this.invalid && "any-invalid",
            this.disabled && "any-disabled",
            this.readonly && "any-readonly",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div
            {...trackPT.attrs}
            ref={(el) => (this.track = el as HTMLElement)}
            part={classNames("track", trackPT.part)}
            class={classNames("any-slider-track", trackPT.class)}
            style={trackPT.style}
            onPointerDown={this.onPointerDown}
            onPointerMove={this.onPointerMove}
            onPointerUp={this.onPointerUp}
            onPointerCancel={this.onPointerUp}
          >
            {this.ticks().map((tick) => {
              const tickPT = section("tick", { tick });
              const position = `${this.percent(tick)}%`;
              return (
                <span
                  {...tickPT.attrs}
                  part={classNames("tick", tickPT.part)}
                  class={classNames(
                    "any-slider-tick",
                    tick >= (this.range ? values[0] : min) &&
                      tick <= (this.range ? values[1] : values[0]) &&
                      "any-slider-tick-active",
                    tickPT.class
                  )}
                  style={mergeStyles(vertical ? { bottom: position } : { left: position }, tickPT.style)}
                  aria-hidden="true"
                ></span>
              );
            })}
            <span
              {...rangePT.attrs}
              part={classNames("range", rangePT.part)}
              class={classNames("any-slider-range", rangePT.class)}
              style={mergeStyles(rangeStyle, rangePT.style)}
            ></span>
            {values.map((value, index) => {
              const handlePT = section("handle", { index, value });
              const tooltipPT = section("tooltip", { index, value });
              const position = `${this.percent(value)}%`;
              // On a phone the finger covers the handle, so the value shows in a
              // bubble above it while dragging, also when `tooltip` is "none".
              const mobileBubble =
                this.resolvedDeviceMode === "mobile" && !this.isUnstyled && this.dragging === index;
              const showTooltip =
                this.tooltip === "always" ||
                mobileBubble ||
                (this.tooltip === "active" && (this.focused === index || this.dragging === index));
              return (
                <span
                  {...handlePT.attrs}
                  ref={(el) => (this.handles[index] = el as HTMLElement)}
                  part={classNames("handle", handlePT.part)}
                  id={index === 0 ? this.inputId : `${this.inputId}-end`}
                  class={classNames(
                    "any-slider-handle",
                    this.dragging === index && "any-slider-handle-active",
                    handlePT.class
                  )}
                  style={mergeStyles(vertical ? { bottom: position } : { left: position }, handlePT.style)}
                  role="slider"
                  tabindex={this.disabled ? -1 : 0}
                  aria-valuemin={String(this.range && index === 1 ? values[0] : min)}
                  aria-valuemax={String(this.range && index === 0 ? values[1] : max)}
                  aria-valuenow={String(value)}
                  aria-valuetext={this.valueFormat ? this.format(value) : undefined}
                  aria-orientation={this.orientation}
                  aria-label={this.handleLabel(index)}
                  aria-labelledby={this.ariaLabelledBy || undefined}
                  aria-disabled={this.disabled ? "true" : undefined}
                  aria-readonly={this.readonly ? "true" : undefined}
                  aria-invalid={this.invalid ? "true" : undefined}
                  aria-required={this.required ? "true" : undefined}
                  aria-describedby={helperId}
                  onKeyDown={(event) => this.onKeyDown(event, index)}
                  onFocus={(event) => {
                    this.focused = index;
                    this.aOnFocus.emit(event);
                  }}
                  onBlur={(event) => {
                    if (this.focused === index) this.focused = -1;
                    this.aOnBlur.emit(event);
                  }}
                >
                  {showTooltip && (
                    <span
                      {...tooltipPT.attrs}
                      part={classNames("tooltip", tooltipPT.part)}
                      class={classNames("any-slider-tooltip", tooltipPT.class)}
                      style={tooltipPT.style}
                      aria-hidden="true"
                    >
                      {this.format(value)}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
        {this.helperText && (
          <small
            {...helperPT.attrs}
            part={classNames("helper", helperPT.part)}
            id={helperId}
            class={classNames("any-slider-helper", this.invalid && "any-invalid-helper", helperPT.class)}
            style={helperPT.style}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}
