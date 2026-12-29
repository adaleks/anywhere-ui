import { describe, it, expect, render } from "@stencil/vitest";
import "../message-mobile";

describe("message-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<message-mobile></message-mobile>");

    expect(root.tagName.toLowerCase()).toBe("message-mobile");
  });
});
