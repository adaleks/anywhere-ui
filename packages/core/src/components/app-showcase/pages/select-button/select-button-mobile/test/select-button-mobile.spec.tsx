import { describe, it, expect, render } from "@stencil/vitest";
import "../select-button-mobile";

describe("select-button-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<select-button-mobile></select-button-mobile>");

    expect(root.tagName.toLowerCase()).toBe("select-button-mobile");
  });
});
