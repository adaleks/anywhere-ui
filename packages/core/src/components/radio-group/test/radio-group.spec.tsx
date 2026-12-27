import { describe, it, expect, render } from "@stencil/vitest";
import "../radio-group";
import "../../radio-button/radio-button";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

// attributes at construction break the spec renderer ($instanceValues$), so the
// radio buttons are appended and the props set after the group rendered
const renderGroup = async () => {
  const result = await render("<any-radio-group></any-radio-group>");
  for (const [value, label] of [["s", "Small"], ["m", "Medium"]]) {
    const button = document.createElement("any-radio-button") as HTMLAnyRadioButtonElement;
    Object.assign(button, { value, label });
    result.root.append(button);
  }
  await result.setProps({ name: "size" });
  await result.waitForChanges();
  return result;
};

const radio = (root: Element, value: string) =>
  Array.from(root.querySelectorAll("any-radio-button")).find((button) => button.value === value);

const clickBox = (root: Element, value: string) =>
  (radio(root, value).shadowRoot.querySelector(".any-radiobutton-box") as HTMLElement).click();

describe("any-radio-group", () => {
  it("renders", async () => {
    const { root } = await render("<any-radio-group></any-radio-group>");

    expect(root.tagName.toLowerCase()).toBe("any-radio-group");
  });

  it("applies pass through props and the unstyled class", async () => {
    const { root, setProps } = await render(
      "<any-radio-group></any-radio-group>"
    );
    await setProps({
      unstyled: true,
      pt: { root: { class: "pt-root", "data-pt": "root" } },
    });

    expect(root.classList.contains("any-unstyled")).toBe(true);
    expect(root.classList.contains("pt-root")).toBe(true);
    expect(root.getAttribute("data-pt")).toBe("root");
    expect(root.getAttribute("part")).toContain("root");
  });

  it("disables every radio button and leaves the form data (#395)", async () => {
    const { root, setProps, waitForChanges } = await renderGroup();
    await setProps({ value: "m" });
    expect(formValue(root, "size")).toBe("m");

    await setProps({ disabled: true });
    await waitForChanges();
    expect(root.getAttribute("aria-disabled")).toBe("true");
    for (const value of ["s", "m"]) {
      const input = radio(root, value).shadowRoot.querySelector("input");
      expect(input.disabled).toBe(true);
      expect(radio(root, value).shadowRoot.querySelector(".any-radiobutton-box").classList).toContain("any-disabled");
    }
    expect(formValue(root, "size")).toBeNull();

    // a click on a radio button does not change the value
    clickBox(root, "s");
    radio(root, "s").click();
    await waitForChanges();
    expect((root as HTMLAnyRadioGroupElement).value).toBe("m");

    await setProps({ disabled: false });
    await waitForChanges();
    expect(radio(root, "s").shadowRoot.querySelector("input").disabled).toBe(false);
    radio(root, "s").click();
    await waitForChanges();
    expect((root as HTMLAnyRadioGroupElement).value).toBe("s");
  });

  it("keeps the value while readonly (#395)", async () => {
    const { root, setProps, waitForChanges } = await renderGroup();
    await setProps({ value: "m", readonly: true });
    await waitForChanges();
    expect(root.getAttribute("aria-readonly")).toBe("true");

    radio(root, "s").click();
    clickBox(root, "s");
    await waitForChanges();
    expect((root as HTMLAnyRadioGroupElement).value).toBe("m");
    expect(radio(root, "s").shadowRoot.querySelector("input").disabled).toBe(false);
    // read-only still submits
    expect(formValue(root, "size")).toBe("m");
  });

  it("wires required, invalid and the helper text (#395)", async () => {
    const { root, setProps } = await renderGroup();
    expect(root.shadowRoot.querySelector(".any-radio-group-helper")).toBeNull();
    expect(root.hasAttribute("aria-invalid")).toBe(false);

    await setProps({ required: true, invalid: true, helperText: "Pick a size", pt: { helper: { class: "pt-helper" } } });
    expect(root.getAttribute("aria-required")).toBe("true");
    expect(root.getAttribute("aria-invalid")).toBe("true");
    expect(root.getAttribute("aria-description")).toBe("Pick a size");
    const helper = root.shadowRoot.querySelector(".any-radio-group-helper");
    expect(helper.textContent).toBe("Pick a size");
    expect(helper.classList).toContain("any-invalid-helper");
    expect(helper.classList).toContain("pt-helper");
    expect(helper.getAttribute("part")).toContain("helper");
  });
});
