import { describe, it, expect, render } from "@stencil/vitest";
import "../chip-mobile";

describe("chip-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<chip-mobile></chip-mobile>");

    expect(root.tagName.toLowerCase()).toBe("chip-mobile");
  });
});
