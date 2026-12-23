import { describe, it, expect, render } from "@stencil/vitest";
import "../ripple-effect-mobile";

describe("ripple-effect-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<ripple-effect-mobile></ripple-effect-mobile>");

    expect(root.tagName.toLowerCase()).toBe("ripple-effect-mobile");
  });
});
