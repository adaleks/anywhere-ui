import { describe, it, expect, render } from "@stencil/vitest";
import "../input-textarea-mobile";

describe("input-textarea-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<input-textarea-mobile></input-textarea-mobile>");

    expect(root.tagName.toLowerCase()).toBe("input-textarea-mobile");
  });
});
