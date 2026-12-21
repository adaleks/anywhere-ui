/**
 * jsdom implements `attachInternals()` but not `ElementInternals.setFormValue()`,
 * so form-associated components (see `setFormValue` in `utils/helpers`) submit
 * nothing in specs. `recordFormValues()` records what each host would submit;
 * `formValue()` reads it like `new FormData(form).get(name)` would. Real form
 * submission is covered by `utils/test/form-associated.e2e.ts`.
 */
export const recordFormValues = () => {
  const proto = HTMLElement.prototype as any;
  if (proto.__anyRecordsFormValues) return;
  const attach = proto.attachInternals;
  proto.attachInternals = function (this: HTMLElement & { __anyFormValue?: unknown }) {
    const internals = attach ? attach.call(this) : {};
    internals.setFormValue = (value: unknown) => {
      this.__anyFormValue = value;
    };
    return internals;
  };
  proto.__anyRecordsFormValues = true;
};

/** The value `host` submits under `name`, or `null` when it submits nothing. */
export const formValue = (host: Element, name: string): FormDataEntryValue | null => {
  const value = (host as Element & { __anyFormValue?: unknown }).__anyFormValue;
  return value instanceof FormData ? value.get(name) : null;
};
