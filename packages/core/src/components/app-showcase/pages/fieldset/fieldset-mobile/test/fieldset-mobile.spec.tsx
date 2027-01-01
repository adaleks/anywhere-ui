import { describe, it, expect, render } from "@stencil/vitest";
import "../fieldset-mobile";

describe("fieldset-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<fieldset-mobile></fieldset-mobile>");

    expect(root.tagName.toLowerCase()).toBe("fieldset-mobile");
  });
});
