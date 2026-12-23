import { describe, it, expect, render } from "@stencil/vitest";
import "../vs-mobile";

describe("vs-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<vs-mobile></vs-mobile>");

    expect(root.tagName.toLowerCase()).toBe("vs-mobile");
  });
});
