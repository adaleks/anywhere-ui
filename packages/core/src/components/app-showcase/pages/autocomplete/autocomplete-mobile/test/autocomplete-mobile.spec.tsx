import { describe, it, expect, render } from "@stencil/vitest";
import "../autocomplete-mobile";

describe("autocomplete-mobile", () => {
  it("renders", async () => {
    const { root } = await render("<autocomplete-mobile></autocomplete-mobile>");

    expect(root.tagName.toLowerCase()).toBe("autocomplete-mobile");
  });
});
