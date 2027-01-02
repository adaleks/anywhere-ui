import { h } from "@stencil/core";
import { classNames, splitPT } from "./pt";
import { emptySlots, FilledSlots, filledSlots, observeSlots, slotsChanged } from "./slots";

/** Where a floating label goes once the field has the focus or a value. */
export type FloatLabelVariant = "over" | "in" | "on";

const VARIANTS: readonly string[] = ["over", "in", "on"];

/**
 * The variant a `floatLabel` value asks for, or `undefined` for a label that does not float. The
 * prop takes a boolean or a string, so Stencil hands over an attribute as its text: `float-label`
 * and `float-label="true"` are `over`, `float-label="false"` is off.
 */
export const floatLabelVariant = (value: unknown): FloatLabelVariant | undefined => {
  if (value === undefined || value === null || value === false || value === "false") return undefined;
  return VARIANTS.includes(value as string) ? (value as FloatLabelVariant) : "over";
};

/** The slots for an icon or a button inside the box of a field. */
export const FIELD_SLOTS = ["fieldStart", "fieldEnd"] as const;

export type FieldSlotName = (typeof FIELD_SLOTS)[number];

export type FieldSlots = FilledSlots<FieldSlotName>;

export const emptyFieldSlots = (): FieldSlots => emptySlots(FIELD_SLOTS);

/**
 * Follows which of the `fieldStart` and `fieldEnd` slots of a field have content: an empty one
 * takes no room. It reads the light DOM when the field connects, on the server too.
 */
export class FieldSlotsController {
  private observer: MutationObserver | null = null;
  private current = emptyFieldSlots();

  constructor(
    private readonly host: () => HTMLElement,
    private readonly changed: (slots: FieldSlots) => void
  ) {}

  connect() {
    this.read();
    this.observer = observeSlots(this.host(), this.read);
  }

  disconnect() {
    this.observer?.disconnect();
    this.observer = null;
  }

  private read = () => {
    const { fieldStart, fieldEnd } = filledSlots(this.host(), FIELD_SLOTS);
    // the default slot of a field (options, templates) is not its concern
    const next = { default: false, fieldStart, fieldEnd };
    if (!slotsChanged(this.current, next)) return;
    this.current = next;
    this.changed(next);
  };
}

/** How a floating label gets to its place. */
export type FloatLabelAnimation = "slide" | "fade" | "none";

export interface FieldState {
  /** The label's text; without one nothing floats. */
  label?: string | null;
  floatLabel?: unknown;
  /** `slide` (the default) needs no class. */
  animation?: FloatLabelAnimation;
  slots?: FieldSlots;
  /** The field shows a value, so the label stays out of its way. */
  filled?: boolean;
  /** The panel of the field is open. */
  opened?: boolean;
}

/**
 * The classes of the row around a field's box (`components/input-text/form-field.scss`). The
 * padded element that holds the text has the class `any-field-control`.
 */
export const fieldClasses = ({ label, floatLabel, animation, slots, filled, opened }: FieldState): string => {
  const variant = label ? floatLabelVariant(floatLabel) : undefined;
  const start = !!slots?.fieldStart;
  const end = !!slots?.fieldEnd;
  return classNames(
    (variant || start || end) && "any-field-active",
    variant && `any-field-float any-field-float-${variant}`,
    variant && (animation === "fade" || animation === "none") && `any-field-animation-${animation}`,
    start && "any-field-has-start",
    end && "any-field-has-end",
    filled && "any-field-filled",
    opened && "any-field-open"
  );
};

type SplitPT = ReturnType<typeof splitPT>;

export interface FieldLabelOptions {
  label?: string | null;
  floatLabel?: unknown;
  id?: string;
  htmlFor?: string;
  /** The part (and Pass Through section) of the label. */
  part?: string;
  pt: SplitPT;
  /** Moves the focus to the field: the browser's own label click would also open its panel. */
  focus?: () => void;
}

const fieldLabel = ({ label, id, htmlFor, part = "label", pt, focus }: FieldLabelOptions, className: string) => (
  <label
    {...pt.attrs}
    id={id}
    part={classNames(part, pt.part)}
    class={classNames(className, pt.class)}
    style={pt.style}
    htmlFor={htmlFor}
    onClick={
      focus &&
      ((event: MouseEvent) => {
        event.preventDefault();
        focus();
      })
    }
  >
    {label}
  </label>
);

/** The label above the field, when it does not float; goes before the row. */
export const renderStaticLabel = (options: FieldLabelOptions) =>
  options.label && !floatLabelVariant(options.floatLabel) ? fieldLabel(options, "any-field-static-label") : null;

/** The floating label; goes into the row, before the control. */
export const renderFloatLabel = (options: FieldLabelOptions) =>
  options.label && floatLabelVariant(options.floatLabel) ? (
    <span class="any-field-label-holder">{fieldLabel(options, "any-field-label")}</span>
  ) : null;

/** The holder of an icon or a button inside the box; goes into the row, next to the control. */
export const renderFieldSlot = (name: FieldSlotName, slots: FieldSlots, pt: SplitPT) =>
  slots[name] ? (
    <span
      {...pt.attrs}
      part={classNames(name, pt.part)}
      class={classNames("any-field-slot", `any-field-slot-${name === "fieldStart" ? "start" : "end"}`, pt.class)}
      style={pt.style}
    >
      <slot name={name} />
    </span>
  ) : null;
