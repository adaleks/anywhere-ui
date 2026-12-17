import { describe, it, expect, render } from "@stencil/vitest";
import "../dialog-mobile";

describe("dialog-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<dialog-mobile></dialog-mobile>");

    expect(root.tagName.toLowerCase()).toBe("dialog-mobile");
  });
});
