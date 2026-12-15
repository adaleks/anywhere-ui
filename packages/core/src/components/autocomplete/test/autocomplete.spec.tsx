import { describe, it, expect, render } from "@stencil/vitest";
import "../autocomplete";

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
});
