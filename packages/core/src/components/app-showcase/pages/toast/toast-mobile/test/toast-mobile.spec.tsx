import { describe, it, expect, render } from "@stencil/vitest";
import "../toast-mobile";

describe("toast-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<toast-mobile></toast-mobile>");

    expect(root.tagName.toLowerCase()).toBe("toast-mobile");
  });
});
