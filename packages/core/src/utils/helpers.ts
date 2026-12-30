import { Build } from "@stencil/core";
declare const __zone_symbol__requestAnimationFrame: any;
declare const requestAnimationFrame: any;

export type Attributes = { [key: string]: any };

/**
 * Hands a form control's value to its `<form>` through `ElementInternals`: the
 * component is a form-associated custom element (`formAssociated: true` with
 * `@AttachInternals()`). Nothing is added to the light DOM, which a framework
 * (React, Vue, Angular, Svelte) owns and compares while it hydrates a
 * server-rendered page. The entry is submitted under `name`, like a native
 * input, and left out while the control is disabled or has no name.
 *
 * @param internals The component's `ElementInternals`
 * @param name The form field name
 * @param value The submitted value
 * @param disabled If true, the control is left out of the form data
 */
export const setFormValue = (
  internals: ElementInternals | undefined,
  name: string | undefined | null,
  value: string | undefined | null,
  disabled: boolean
) => {
  // the server renderer has no forms; jsdom has no `setFormValue`
  if (!Build.isBrowser || typeof internals?.setFormValue !== "function") return;
  if (disabled || !name) {
    internals.setFormValue(null);
    return;
  }
  const entry = new FormData();
  entry.append(name, value ?? "");
  internals.setFormValue(entry);
};

/**
 * Hands the constraint validation of a native control inside the shadow root to
 * the form-associated host (`required`, `maxlength`): a `<form>` then refuses to
 * submit an invalid control and points the browser's message at the inner
 * control, as it did when the control was in the light DOM.
 *
 * @param internals The component's `ElementInternals`
 * @param control The native `<input>` or `<textarea>` in the shadow root
 */
export const setFormValidity = (
  internals: ElementInternals | undefined,
  control: HTMLInputElement | HTMLTextAreaElement | null | undefined
) => {
  if (!Build.isBrowser || typeof internals?.setValidity !== "function" || !control) return;
  if (control.validity.valid) {
    internals.setValidity({});
    return;
  }
  internals.setValidity(control.validity, control.validationMessage, control);
};

/**
 * The browser's own (localized) message for a constraint, read from a detached input: for a
 * component that reports its validity through `ElementInternals` without a native control that
 * has the same state (InputMask's drawn mask, InputOtp's cells).
 */
export const nativeValidationMessage = (constraint: "valueMissing" | "patternMismatch"): string => {
  if (!Build.isBrowser || typeof document === "undefined") return "";
  const probe = document.createElement("input");
  if (constraint === "valueMissing") {
    probe.required = true;
  } else {
    probe.pattern = "a";
    probe.value = "b";
  }
  return probe.validationMessage;
};

/**
 * The text of the `<label>` elements that point to a form-associated host
 * (`<label for="host-id">` or a wrapping label). A label outside the shadow root
 * cannot point to the native control inside it, so the component gives the
 * control this text as its accessible name.
 *
 * @param internals The component's `ElementInternals`
 */
export const externalLabelText = (internals: ElementInternals | undefined): string | undefined => {
  if (!Build.isBrowser || !internals?.labels) return undefined;
  const text = Array.from(internals.labels)
    .map((label) => label.textContent?.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(" ");
  return text || undefined;
};

/**
 * The first direct child of `host` that matches `selector`. Use it instead of
 * `host.querySelector(":scope > …")`: the server renderer (`hydrate`) does not
 * support `:scope`, and these lookups run while a component loads.
 */
export const directChild = <T extends Element = HTMLElement>(
  host: Element,
  selector: string
): T | null =>
  (Array.from(host.children).find((child) => child.matches(selector)) as T | undefined) ?? null;

export const hasShadowDom = (el: HTMLElement) => {
  return !!el.shadowRoot && !!(el as any).attachShadow;
};

export const addEventListener = (
  el: any,
  eventName: string,
  callback: any,
  opts?: any
) => {
  if (typeof (window as any) !== "undefined") {
    const win = window as any;
    const config = win && win.AnywhereUI && win.AnywhereUI.config;
    if (config) {
      const ael =
        typeof config.get === "function" ? config.get("_ael") : config._ael;
      if (ael) {
        return ael(el, eventName, callback, opts);
      } else if (config._ael) {
        return config._ael(el, eventName, callback, opts);
      }
    }
  }

  return el.addEventListener(eventName, callback, opts);
};

export const removeEventListener = (
  el: any,
  eventName: string,
  callback: any,
  opts?: any
) => {
  if (typeof (window as any) !== "undefined") {
    const win = window as any;
    const config = win && win.AnywhereUI && win.AnywhereUI.config;
    if (config) {
      const rel =
        typeof config.get === "function" ? config.get("_rel") : config._rel;
      if (rel) {
        return rel(el, eventName, callback, opts);
      } else if (config._rel) {
        return config._rel(el, eventName, callback, opts);
      }
    }
  }

  return el.removeEventListener(eventName, callback, opts);
};

/**
 * Patched version of requestAnimationFrame that avoids ngzone
 * Use only when you know ngzone should not run
 */
export const raf = (h: any) => {
  if (typeof __zone_symbol__requestAnimationFrame === "function") {
    return __zone_symbol__requestAnimationFrame(h);
  }
  if (typeof requestAnimationFrame === "function") {
    return requestAnimationFrame(h);
  }
  return setTimeout(h);
};

/**
 * Elements inside of web components sometimes need to inherit global attributes
 * set on the host. For example, the inner input in `ion-input` should inherit
 * the `title` attribute that developers set directly on `ion-input`. This
 * helper function should be called in componentWillLoad and assigned to a variable
 * that is later used in the render function.
 *
 * This does not need to be reactive as changing attributes on the host element
 * does not trigger a re-render.
 */
export const inheritAttributes = (
  el: HTMLElement,
  attributes: string[] = []
) => {
  const attributeObject: Attributes = {};

  attributes.forEach((attr) => {
    if (el.hasAttribute(attr)) {
      const value = el.getAttribute(attr);
      if (value !== null) {
        attributeObject[attr] = el.getAttribute(attr);
      }
      el.removeAttribute(attr);
    }
  });

  return attributeObject;
};
