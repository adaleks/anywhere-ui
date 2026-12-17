import { describe, it, expect, render } from "@stencil/vitest";
import "../button-mobile";

describe("button-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<button-mobile></button-mobile>");

    expect(root.tagName.toLowerCase()).toBe("button-mobile");
  });
});
