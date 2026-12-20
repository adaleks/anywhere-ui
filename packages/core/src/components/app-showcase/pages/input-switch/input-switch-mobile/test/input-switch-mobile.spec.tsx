import { describe, it, expect, render } from "@stencil/vitest";
import "../input-switch-mobile";

describe("input-switch-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-switch-mobile></input-switch-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-switch-mobile");
  });
});
