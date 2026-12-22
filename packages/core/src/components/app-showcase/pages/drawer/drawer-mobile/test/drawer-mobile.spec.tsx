import { describe, it, expect, render } from "@stencil/vitest";
import "../drawer-mobile";

describe("drawer-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<drawer-mobile></drawer-mobile>");

    expect(root.tagName.toLowerCase()).toBe("drawer-mobile");
  });
});
