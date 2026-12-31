import { describe, it, expect, render } from "@stencil/vitest";
import "../rating-mobile";

describe("rating-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<rating-mobile></rating-mobile>");

    expect(root.tagName.toLowerCase()).toBe("rating-mobile");
  });
});
