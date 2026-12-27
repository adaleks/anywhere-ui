import { describe, it, expect, render } from "@stencil/vitest";
import "../input-textarea";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

describe("any-input-textarea", () => {
  it("renders", async () => {
    const { root } = await render("<any-input-textarea></any-input-textarea>");

    expect(root.tagName.toLowerCase()).toBe("any-input-textarea");
  });

  it("applies pass through classes and parts", async () => {
    const { root, setProps } = await render(
      "<any-input-textarea></any-input-textarea>"
    );
    await setProps({
      label: "Bio",
      pt: {
        root: { class: "pt-root" },
        wrapper: { class: "pt-wrapper" },
        label: { class: "pt-label" },
        textarea: { class: "pt-textarea" },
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
      root.shadowRoot.querySelector('[part~="textarea"]').classList.contains("pt-textarea")
    ).toBe(true);
  });

  it("applies the unstyled host class", async () => {
    const { root, setProps } = await render(
      "<any-input-textarea></any-input-textarea>"
    );
    await setProps({ unstyled: true });

    expect(root.classList.contains("any-unstyled")).toBe(true);
  });

  it("is a shadow component that submits its value under name", async () => {
    const { root, setProps } = await render("<any-input-textarea></any-input-textarea>");
    await setProps({ name: "bio", value: "Analytical engines" });

    expect(root.shadowRoot.querySelector("textarea")).not.toBeNull();
    expect(root.querySelector("textarea")).toBeNull();
    expect(formValue(root, "bio")).toBe("Analytical engines");

    await setProps({ disabled: true });
    expect(formValue(root, "bio")).toBeNull();
  });
});
