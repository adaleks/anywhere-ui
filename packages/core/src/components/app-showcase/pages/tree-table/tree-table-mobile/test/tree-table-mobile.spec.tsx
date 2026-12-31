import { describe, it, expect, render } from "@stencil/vitest";
import "../tree-table-mobile";

describe("tree-table-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<tree-table-mobile></tree-table-mobile>");

    expect(root.tagName.toLowerCase()).toBe("tree-table-mobile");
  });
});
