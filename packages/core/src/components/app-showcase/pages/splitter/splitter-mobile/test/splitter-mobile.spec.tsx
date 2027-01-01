import { describe, it, expect, render } from "@stencil/vitest";
import "../splitter-mobile";

describe("splitter-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<splitter-mobile></splitter-mobile>");

    expect(root.tagName.toLowerCase()).toBe("splitter-mobile");
  });
});
