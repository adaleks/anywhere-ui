import { describe, it, expect, render } from "@stencil/vitest";
import "../input-mask-mobile";

describe("input-mask-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-mask-mobile></input-mask-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-mask-mobile");
  });
});
