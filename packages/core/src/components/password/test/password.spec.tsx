import { describe, it, expect, render } from "@stencil/vitest";
import "../password";
import "../../button/button";
import "../../overlay/overlay";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

const input = (root: HTMLElement) =>
  root.shadowRoot.querySelector("input") as HTMLInputElement;

const type = async (root: HTMLElement, value: string, waitForChanges: () => Promise<void>) => {
  const field = input(root);
  field.value = value;
  // an event of the document's own window (the global Event is Node's)
  const event = field.ownerDocument.createEvent("Event");
  event.initEvent("input", true, false);
  field.dispatchEvent(event);
  await waitForChanges();
};

describe("any-password", () => {
  it("renders a masked field in its shadow root", async () => {
    const { root } = await render("<any-password></any-password>");

    expect(input(root).type).toBe("password");
    expect(root.querySelector("input")).toBeNull();
    // a sign-in field by default: password managers fill it
    expect(input(root).getAttribute("autocomplete")).toBe("current-password");
    expect(root.shadowRoot.querySelector("any-button")).toBeNull();
  });

  it("emits valueChange and submits the password under name", async () => {
    const { root, setProps, waitForChanges } = await render("<any-password></any-password>");
    await setProps({ name: "password" });
    const values: string[] = [];
    root.addEventListener("valueChange", (event: CustomEvent<string>) => values.push(event.detail));

    await type(root, "s3cret", waitForChanges);

    expect(values).toEqual(["s3cret"]);
    expect((root as any).value).toBe("s3cret");
    expect(formValue(root, "password")).toBe("s3cret");

    await setProps({ disabled: true });
    expect(formValue(root, "password")).toBeNull();
  });

  it("shows and hides the password with toggleMask", async () => {
    const { root, setProps, waitForChanges } = await render("<any-password></any-password>");
    await setProps({ toggleMask: true, value: "s3cret" });

    const toggle = root.shadowRoot.querySelector("any-button") as any;
    expect(toggle.pt.root["aria-label"]).toBe("Show password");
    expect(toggle.pt.root["aria-pressed"]).toBe("false");
    expect(toggle.pt.root["aria-controls"]).toBe(input(root).id);

    toggle.click();
    await waitForChanges();
    expect(input(root).type).toBe("text");
    expect((root.shadowRoot.querySelector("any-button") as any).pt.root["aria-pressed"]).toBe("true");

    toggle.click();
    await waitForChanges();
    expect(input(root).type).toBe("password");
  });

  it("rates the strength with the default and custom patterns", async () => {
    const { root, setProps, waitForChanges } = await render("<any-password></any-password>");
    await setProps({ feedback: true });
    const info = () => root.shadowRoot.querySelector('[part~="info"]');
    const meterLabel = () => root.shadowRoot.querySelector('[part~="meterLabel"]');

    expect(info().textContent).toBe("Enter a password");
    expect(info().getAttribute("aria-live")).toBe("polite");
    // a new password by default with feedback
    expect(input(root).getAttribute("autocomplete")).toBe("new-password");

    await type(root, "abc", waitForChanges);
    expect(info().textContent).toBe("Weak");
    expect(meterLabel().classList.contains("any-password-weak")).toBe(true);

    await type(root, "abc123", waitForChanges);
    expect(info().textContent).toBe("Medium");
    expect(meterLabel().classList.contains("any-password-medium")).toBe(true);

    await type(root, "Abc12345", waitForChanges);
    expect(info().textContent).toBe("Strong");
    expect(meterLabel().classList.contains("any-password-strong")).toBe(true);

    await setProps({ strongRegex: "^.{12,}$", strongLabel: "Long enough" });
    expect(info().textContent).toBe("Medium");
    await type(root, "correct horse battery", waitForChanges);
    expect(info().textContent).toBe("Long enough");

    // an invalid pattern falls back to the default
    await setProps({ strongRegex: "(" });
    await type(root, "Abc12345", waitForChanges);
    expect(info().textContent).toBe("Long enough");
  });

  it("wires invalid state and helper text to the field", async () => {
    const { root, setProps } = await render("<any-password></any-password>");
    await setProps({ invalid: true, helperText: "Use at least 8 characters", required: true });

    const field = input(root);
    const helper = root.shadowRoot.querySelector(`#${field.id}-helper`);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe(helper.id);
    expect(field.required).toBe(true);
    expect(field.classList.contains("any-invalid")).toBe(true);
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
  });

  it("blocks typing, the toggle and the panel while disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-password></any-password>");
    await setProps({ toggleMask: true, feedback: true, value: "s3cret", disabled: true });

    const toggle = root.shadowRoot.querySelector("any-button") as any;
    expect(input(root).disabled).toBe(true);
    expect(toggle.disabled).toBe(true);

    root.shadowRoot.querySelector('[part~="root"]').dispatchEvent(new FocusEvent("focusin"));
    await waitForChanges();
    expect(root.shadowRoot.querySelector("any-overlay").visible).toBe(false);

    await (root as any).setFocus();
    expect(root.shadowRoot.activeElement).toBeNull();
    expect(input(root).type).toBe("password");
  });

  it("applies pass through classes, the unstyled class and the shared props", async () => {
    const { root, setProps } = await render("<any-password></any-password>");
    await setProps({
      toggleMask: true,
      feedback: true,
      unstyled: true,
      styleClass: "my-password",
      pt: {
        root: { class: "pt-root" },
        input: { class: "pt-input" },
        toggle: { class: "pt-toggle" },
        panel: { class: "pt-panel" },
        meter: { class: "pt-meter" },
        meterLabel: { class: "pt-meter-label" },
        info: { class: "pt-info" },
      },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    const root_ = root.shadowRoot.querySelector('[part~="root"]');
    expect(root_.classList.contains("pt-root")).toBe(true);
    expect(root_.classList.contains("my-password")).toBe(true);
    for (const [part, cls] of [
      ["input", "pt-input"],
      ["toggle", "pt-toggle"],
      ["panel", "pt-panel"],
      ["meter", "pt-meter"],
      ["meterLabel", "pt-meter-label"],
      ["info", "pt-info"],
    ]) {
      expect(root.shadowRoot.querySelector(`[part~="${part}"]`).classList.contains(cls)).toBe(true);
    }
  });

  it("hands out its native input and focuses it", async () => {
    const { root } = await render("<any-password></any-password>");
    const field = await (root as any).getNativeElement();

    expect(field).toBe(input(root));
    await (root as any).setFocus();
    expect(root.shadowRoot.activeElement).toBe(field);
  });
});
