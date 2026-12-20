import { describe, it, expect, render } from "@stencil/vitest";
import "../badge-dot";

describe("badge-dot", () => {
  it("renders", async () => {
    const { root } = await render("<badge-dot></badge-dot>");

    expect(root.tagName.toLowerCase()).toBe("badge-dot");
  });
});
