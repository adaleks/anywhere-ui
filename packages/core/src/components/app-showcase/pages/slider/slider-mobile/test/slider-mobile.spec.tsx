import { describe, it, expect, render } from "@stencil/vitest";
import "../slider-mobile";

describe("slider-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<slider-mobile></slider-mobile>");

    expect(root.tagName.toLowerCase()).toBe("slider-mobile");
  });
});
