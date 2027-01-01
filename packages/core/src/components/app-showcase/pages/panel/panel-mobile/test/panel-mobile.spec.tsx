import { describe, it, expect, render } from "@stencil/vitest";
import "../panel-mobile";

describe("panel-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<panel-mobile></panel-mobile>");

    expect(root.tagName.toLowerCase()).toBe("panel-mobile");
  });
});
