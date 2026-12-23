import { describe, it, expect, render } from "@stencil/vitest";
import "../skeleton-mobile";

describe("skeleton-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<skeleton-mobile></skeleton-mobile>");

    expect(root.tagName.toLowerCase()).toBe("skeleton-mobile");
  });
});
