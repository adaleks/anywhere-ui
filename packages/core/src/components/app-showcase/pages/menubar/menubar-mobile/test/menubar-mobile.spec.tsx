import { describe, it, expect, render } from "@stencil/vitest";
import "../menubar-mobile";

describe("menubar-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<menubar-mobile></menubar-mobile>");

    expect(root.tagName.toLowerCase()).toBe("menubar-mobile");
  });
});
