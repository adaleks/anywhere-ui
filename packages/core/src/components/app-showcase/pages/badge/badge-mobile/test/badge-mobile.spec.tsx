import { describe, it, expect, render } from "@stencil/vitest";
import "../badge-mobile";

describe("badge-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<badge-mobile></badge-mobile>");

    expect(root.tagName.toLowerCase()).toBe("badge-mobile");
  });
});
