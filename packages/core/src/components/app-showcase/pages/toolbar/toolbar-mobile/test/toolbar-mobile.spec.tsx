import { describe, it, expect, render } from "@stencil/vitest";
import "../toolbar-mobile";

describe("toolbar-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<toolbar-mobile></toolbar-mobile>");

    expect(root.tagName.toLowerCase()).toBe("toolbar-mobile");
  });
});
