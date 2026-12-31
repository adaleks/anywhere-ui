import { describe, it, expect, render } from "@stencil/vitest";
import "../../components/button/button";
import "../../components/checkbox/checkbox";
import "../../components/date-picker/date-picker";
import "../../components/dropdown/dropdown";
import "../../components/input-number/input-number";
import "../../components/input-switch/input-switch";
import "../../components/input-text/input-text";
import "../../components/input-textarea/input-textarea";
import "../../components/listbox/listbox";
import "../../components/menu/menu";
import "../../components/multiselect/multiselect";
import "../../components/popover/popover";
import "../../components/tooltip/tooltip";
import "../../components/virtual-scroller/virtual-scroller";
import { guideSet } from "../../app/data/deprecated-api.js";

const DEPRECATED_MEMBERS = guideSet().members;

/**
 * #394 renamed these props and methods and 0.13.0 kept the old names as aliases; 1.0.0
 * removed them (#386). The element has the new member and no longer the old one
 * (the 1.0 set of src/app/data/deprecated-api.js lists the renames, `npx @anywhere-ui/migrate` applies them).
 */
describe("members removed in 1.0.0 (#386)", () => {
  for (const [component, renames] of Object.entries(DEPRECATED_MEMBERS) as [string, Record<string, string>][]) {
    it(`any-${component}: ${Object.entries(renames).map(([old, now]) => `${old} → ${now}`).join(", ")}`, async () => {
      const { root } = await render(`<any-${component}></any-${component}>`);
      for (const [old, now] of Object.entries(renames)) {
        expect(now in root, `${now} is a member of any-${component}`).toBe(true);
        expect(old in root, `${old} is gone from any-${component}`).toBe(false);
      }
    });
  }

  it("InputText required sets aria-required (what anyAriaRequired did) and blocks the submit", async () => {
    const { root, setProps } = await render(`<any-input-text></any-input-text>`);
    const input = () => root.shadowRoot.querySelector("input");
    expect(input().hasAttribute("aria-required")).toBe(false);
    await setProps({ required: true });
    expect(input().getAttribute("aria-required")).toBe("true");
    expect(input().required).toBe(true);
  });

  it("InputSwitch ariaLabelledBy labels the switch (what ariaLabeledBy did)", async () => {
    const { root, setProps } = await render(`<any-input-switch></any-input-switch>`);
    await setProps({ ariaLabelledBy: "new-label" });
    expect(root.shadowRoot.querySelector("[aria-labelledby]")?.getAttribute("aria-labelledby")).toBe("new-label");
  });
});
