import { describe, it, expect, render } from "@stencil/vitest";
import "../input-number-mobile";

describe("input-number-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-number-mobile></input-number-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-number-mobile");
  });
});
