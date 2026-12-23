import { describe, it, expect, render } from "@stencil/vitest";
import "../progress-bar-mobile";

describe("progress-bar-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<progress-bar-mobile></progress-bar-mobile>");

    expect(root.tagName.toLowerCase()).toBe("progress-bar-mobile");
  });
});
