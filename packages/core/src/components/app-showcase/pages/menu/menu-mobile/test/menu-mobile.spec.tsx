import { describe, it, expect, render } from "@stencil/vitest";
import "../menu-mobile";

describe("menu-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<menu-mobile></menu-mobile>");

    expect(root.tagName.toLowerCase()).toBe("menu-mobile");
  });
});
