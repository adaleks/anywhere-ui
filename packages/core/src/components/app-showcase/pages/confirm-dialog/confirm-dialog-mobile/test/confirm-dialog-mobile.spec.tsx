import { describe, it, expect, render } from "@stencil/vitest";
import "../confirm-dialog-mobile";

describe("confirm-dialog-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<confirm-dialog-mobile></confirm-dialog-mobile>");

    expect(root.tagName.toLowerCase()).toBe("confirm-dialog-mobile");
  });
});
