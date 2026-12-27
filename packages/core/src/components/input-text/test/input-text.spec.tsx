import { describe, it, expect, render } from "@stencil/vitest";
import "../input-text";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

describe("any-input-text", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-text></any-input-text>");

    expect(root.tagName.toLowerCase()).toBe("any-input-text");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-text></any-input-text>"
    );
    await setProps({
      label: "Name",
      pt: {
        root: { class: "pt-root" },
        wrapper: { class: "pt-wrapper" },
        label: { class: "pt-label" },
        input: { class: "pt-input" },
      },
    });

    expect(
      root.shadowRoot.querySelector('[part~="root"]').classList.contains("pt-root")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="wrapper"]').classList.contains("pt-wrapper")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="label"]').classList.contains("pt-label")
    ).toBe(true);
    expect(
      root.shadowRoot.querySelector('[part~="input"]').classList.contains("pt-input")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render("<any-input-text></any-input-text>");
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("wires invalid state and helper text to the native input", async () => {
    const { root, setProps } = await render("<any-input-text></any-input-text>");
    await setProps({
      invalid: true,
      helperText: "Email is required",
    });

    const input = root.shadowRoot.querySelector("input") as HTMLInputElement;
    const helper = root.shadowRoot.querySelector(`#${input.id}-helper`);

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(helper.id);
    expect(input.classList.contains("any-invalid")).toBe(true);
    expect(helper.textContent).toBe("Email is required");
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
  });

  it("is a shadow component that submits its value under name", async () => {
    const { root, setProps } = await render("<any-input-text></any-input-text>");
    await setProps({ name: "email", value: "ada@example.com" });

    expect(root.shadowRoot.querySelector("input")).not.toBeNull();
    expect(root.querySelector("input")).toBeNull();
    expect(formValue(root, "email")).toBe("ada@example.com");

    await setProps({ disabled: true });
    expect(formValue(root, "email")).toBeNull();
  });

  it("hands out its native input and focuses it", async () => {
    const { root } = await render("<any-input-text></any-input-text>");
    const input = await (root as any).getNativeElement();

    expect(input).toBe(root.shadowRoot.querySelector("input"));
    await (root as any).setFocus();
    expect(root.shadowRoot.activeElement).toBe(input);
  });
});
