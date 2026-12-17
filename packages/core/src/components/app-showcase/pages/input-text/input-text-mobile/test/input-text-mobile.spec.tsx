import { describe, it, expect, render } from "@stencil/vitest";
import "../input-text-mobile";

describe("input-text-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-text-mobile></input-text-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-text-mobile");
  });
});
