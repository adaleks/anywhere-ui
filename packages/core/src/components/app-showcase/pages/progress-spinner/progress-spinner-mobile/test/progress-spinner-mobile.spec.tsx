import { describe, it, expect, render } from "@stencil/vitest";
import "../progress-spinner-mobile";

describe("progress-spinner-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<progress-spinner-mobile></progress-spinner-mobile>");

    expect(root.tagName.toLowerCase()).toBe("progress-spinner-mobile");
  });
});
