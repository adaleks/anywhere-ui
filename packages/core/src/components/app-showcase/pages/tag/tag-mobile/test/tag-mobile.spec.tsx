import { describe, it, expect, render } from "@stencil/vitest";
import "../tag-mobile";

describe("tag-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<tag-mobile></tag-mobile>");

    expect(root.tagName.toLowerCase()).toBe("tag-mobile");
  });
});
