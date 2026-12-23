import { describe, it, expect, render } from "@stencil/vitest";
import "../tree-mobile";

describe("tree-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<tree-mobile></tree-mobile>");

    expect(root.tagName.toLowerCase()).toBe("tree-mobile");
  });
});
