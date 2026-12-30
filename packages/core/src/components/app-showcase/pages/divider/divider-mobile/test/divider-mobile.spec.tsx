import { describe, it, expect, render } from "@stencil/vitest";
import "../divider-mobile";

describe("divider-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<divider-mobile></divider-mobile>");

    expect(root.tagName.toLowerCase()).toBe("divider-mobile");
  });
});
