import { describe, it, expect, render } from "@stencil/vitest";
import { formValue, recordFormValues } from "../../../utils/test/form";
import "../input-mask";

recordFormValues();

const nativeOf = (root: HTMLElement) => root.shadowRoot.querySelector("input") as HTMLInputElement;

/** Types into the native input as a browser would: replaces the selection and fires beforeinput and input. */
const typeInto = (input: HTMLInputElement, text: string, inputType = "insertText") => {
  const doc = input.ownerDocument;
  const before = doc.createEvent("Event");
  before.initEvent("beforeinput", true, true);
  Object.assign(before, { inputType, data: text });
  input.dispatchEvent(before);
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  if (inputType === "deleteContentBackward" && start === end) {
    input.value = input.value.slice(0, start - 1) + input.value.slice(end);
    input.setSelectionRange(start - 1, start - 1);
  } else {
    input.value = input.value.slice(0, start) + text + input.value.slice(end);
    input.setSelectionRange(start + text.length, start + text.length);
  }
  const event = doc.createEvent("Event");
  event.initEvent("input", true, false);
  Object.assign(event, { inputType });
  input.dispatchEvent(event);
};

const focus = (input: HTMLInputElement) => {
  const event = input.ownerDocument.createEvent("Event");
  event.initEvent("focus", false, false);
  input.dispatchEvent(event);
};

const blur = (input: HTMLInputElement) => {
  const event = input.ownerDocument.createEvent("Event");
  event.initEvent("blur", false, false);
  input.dispatchEvent(event);
};

describe("any-input-mask", () => {
  it("shows the mask on focus, types into its places and emits the value and complete", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-mask></any-input-mask>");
    await setProps({ mask: "(999) 999-9999", placeholder: "(555) 123-4567" });
    const input = nativeOf(root);
    expect(input.value).toBe("");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    const changes: (string | null)[] = [];
    const completes: string[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));
    root.addEventListener("aOnComplete", (event: CustomEvent) => completes.push(event.detail.value));

    focus(input);
    await waitForChanges();
    expect(input.value).toBe("(___) ___-____");
    input.setSelectionRange(1, 1);
    typeInto(input, "555x1");
    await waitForChanges();
    expect(input.value).toBe("(555) 1__-____");
    expect(root.value).toBe("(555) 1");
    typeInto(input, "234567");
    await waitForChanges();
    expect(root.value).toBe("(555) 123-4567");
    expect(changes.at(-1)).toBe("(555) 123-4567");
    expect(completes).toEqual(["(555) 123-4567"]);

    // Backspace removes the last digit; typing it again completes once more
    typeInto(input, "", "deleteContentBackward");
    await waitForChanges();
    expect(root.value).toBe("(555) 123-456");
    typeInto(input, "7");
    await waitForChanges();
    expect(completes).toHaveLength(2);
  });

  it("reads a raw or formatted value, and unmask keeps the typed characters only", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-mask></any-input-mask>");
    await setProps({ mask: "99/99/9999", value: "24122026" });
    expect(root.value).toBe("24/12/2026");
    expect(nativeOf(root).value).toBe("24/12/2026");

    await setProps({ unmask: true });
    await waitForChanges();
    expect(root.value).toBe("24122026");
    await setProps({ value: "01/02/2027" });
    expect(root.value).toBe("01022027");

    // a typed character equal to a literal stays typed
    await setProps({ mask: "ID-***", value: "IDX" });
    await waitForChanges();
    expect(root.value).toBe("IDX");
    expect(nativeOf(root).value).toBe("ID-IDX");
  });

  it("autoClear empties an incomplete value on blur; without it the form sees a format mismatch", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-mask></any-input-mask>");
    await setProps({ mask: "999-999" });
    const input = nativeOf(root);
    const changes: (string | null)[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));
    focus(input);
    await waitForChanges();
    input.setSelectionRange(0, 0);
    typeInto(input, "12");
    blur(input);
    await waitForChanges();
    expect(root.value).toBeNull();
    expect(input.value).toBe("");
    expect(changes).toEqual(["12", null]);

    await setProps({ autoClear: false, slotChar: "#" });
    focus(input);
    await waitForChanges();
    input.setSelectionRange(0, 0);
    typeInto(input, "12");
    blur(input);
    await waitForChanges();
    expect(root.value).toBe("12");
    expect(input.value).toBe("12#-###");
  });

  it("submits the value under its name and leaves it out while disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-mask></any-input-mask>");
    await setProps({ mask: "9999", name: "pin", value: "1234" });
    expect(formValue(root, "pin")).toBe("1234");

    await setProps({ disabled: true });
    await waitForChanges();
    const input = nativeOf(root);
    expect(input.disabled).toBe(true);
    expect(formValue(root, "pin")).toBeNull();
    // a disabled field takes no typing
    typeInto(input, "9");
    await waitForChanges();
    expect(root.value).toBe("1234");
  });

  it("wires the validation semantics, the letters keyboard, Pass Through and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-mask></any-input-mask>");
    await setProps({
      mask: "aa-9999",
      required: true,
      invalid: true,
      helperText: "Use two letters and four digits",
      styleClass: "extra",
      pt: { root: { class: "custom-root" }, input: { "data-x": "1" }, helper: { class: "custom-helper" } },
      unstyled: true,
    });
    await waitForChanges();
    const input = nativeOf(root);
    const helper = root.shadowRoot.querySelector('[part~="helper"]');
    expect(input.getAttribute("inputmode")).toBe("text");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(helper.id);
    expect(input.required).toBe(true);
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
    expect(helper.classList.contains("custom-helper")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("custom-root")).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="root"]').classList.contains("extra")).toBe(true);
    expect(input.getAttribute("data-x")).toBe("1");
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
