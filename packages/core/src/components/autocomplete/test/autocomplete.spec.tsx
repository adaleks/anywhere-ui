import { describe, it, expect, render } from "@stencil/vitest";
import "../autocomplete";
import "../../chip/chip"; // the chips of a multiple selection

const OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
];

describe("any-autocomplete", () => {
  it("renders and wires its input", async () => {
    const { root } = await render("<any-autocomplete></any-autocomplete>");

    expect(root.tagName.toLowerCase()).toBe("any-autocomplete");
    expect(root.shadowRoot.querySelector('input[role="combobox"]')).not.toBeNull();
  });

  it("emits aOnQuery for typed input", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-autocomplete></any-autocomplete>"
    );
    await setProps({ options: OPTIONS });
    await waitForChanges();

    const queries: string[] = [];
    root.addEventListener("aOnQuery", (event: any) => queries.push(event.detail.query));

    const input = root.shadowRoot.querySelector("input") as HTMLInputElement;
    input.value = "re";
    const event = input.ownerDocument.createEvent("Event");
    event.initEvent("input", true, false);
    input.dispatchEvent(event);
    await waitForChanges();

    expect(queries.at(-1)).toBe("re");
  });

  it("renders a chip per chosen value with multiple and the dropdown button", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-autocomplete></any-autocomplete>"
    );
    await setProps({ options: OPTIONS, multiple: true, dropdown: true, value: ["vue", "custom"] });
    await waitForChanges();

    const chips = Array.from(root.shadowRoot.querySelectorAll(".any-autocomplete-field-chips any-chip"));
    expect(chips.map((chip: any) => chip.label)).toEqual(["Vue", "custom"]);
    expect(root.shadowRoot.querySelector(".any-autocomplete-container")).not.toBeNull();
    const button = root.shadowRoot.querySelector(".any-autocomplete-dropdown") as HTMLButtonElement;
    expect(button.getAttribute("aria-label")).toBe("Show suggestions");

    await setProps({ disabled: true });
    await waitForChanges();
    expect(button.disabled).toBe(true);
    expect(chips.every((chip: any) => !chip.removable)).toBe(true);
  });

  it("treats a single value as one chip and an empty one as none", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-autocomplete></any-autocomplete>"
    );
    await setProps({ options: OPTIONS, multiple: true, value: "react" });
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-autocomplete-field-chips any-chip")).toHaveLength(1);
    await setProps({ value: "" });
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll("any-chip")).toHaveLength(0);
  });
});
