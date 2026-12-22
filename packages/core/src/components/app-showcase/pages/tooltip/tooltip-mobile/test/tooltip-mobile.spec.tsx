import { describe, it, expect, render } from "@stencil/vitest";
import "../tooltip-mobile";

describe("tooltip-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<tooltip-mobile></tooltip-mobile>");

    expect(root.tagName.toLowerCase()).toBe("tooltip-mobile");
  });
});
