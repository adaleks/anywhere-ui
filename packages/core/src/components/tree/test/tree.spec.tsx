import { describe, it, expect, render } from "@stencil/vitest";
import "../tree";
import "../../checkbox/checkbox";

const nodes = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
  { key: "readme", label: "README.md", leaf: true },
];

describe("any-tree", () => {
  it("expands nodes and selects a leaf", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree></any-tree>");
    await setProps({ nodes, selectionMode: "single" });
    await waitForChanges();

    const toggle = root.shadowRoot.querySelector<HTMLButtonElement>(".any-tree-toggle");
    toggle.click();
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-tree-node").length).toBe(3);

    const labels = root.shadowRoot.querySelectorAll<HTMLButtonElement>(".any-tree-label");
    labels[labels.length - 1].click();
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-tree-node-selected").length).toBe(1);
  });

  it("supports checkbox selection and empty state", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree></any-tree>");
    await setProps({ nodes, checkbox: true, selectionMode: "multiple" });
    await waitForChanges();
    root.shadowRoot.querySelector("any-checkbox").shadowRoot.querySelector("input").click();
    await waitForChanges();
    expect(root.shadowRoot.querySelectorAll(".any-tree-node-selected").length).toBe(1);

    await setProps({ nodes: [] });
    await waitForChanges();
    expect(root.shadowRoot.textContent).toContain("No nodes");
  });
});
