import { describe, it, expect, render } from "@stencil/vitest";
import "../accordion-mobile";

describe("accordion-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<accordion-mobile></accordion-mobile>");

    expect(root.tagName.toLowerCase()).toBe("accordion-mobile");
  });
});
