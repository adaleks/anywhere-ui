import { describe, it, expect, render } from "@stencil/vitest";
import "../../components/input-text/input-text";
import "../../components/input-number/input-number";
import "../../components/input-textarea/input-textarea";
import "../../components/password/password";
import "../../components/input-mask/input-mask";
import "../../components/autocomplete/autocomplete";
import "../../components/date-picker/date-picker";
import "../../components/dropdown/dropdown";
import "../../components/multiselect/multiselect";
import { emptyFieldSlots, fieldClasses, floatLabelVariant } from "../form-field";

const SHARED = ["any-input-text", "any-password", "any-input-mask", "any-autocomplete", "any-date-picker", "any-dropdown", "any-multiselect"];

describe("form-field", () => {
  it("reads the floatLabel prop and its attribute text", () => {
    for (const off of [undefined, null, false, "false"]) expect(floatLabelVariant(off)).toBeUndefined();
    for (const over of [true, "", "true", "over", "other"]) expect(floatLabelVariant(over)).toBe("over");
    expect(floatLabelVariant("in")).toBe("in");
    expect(floatLabelVariant("on")).toBe("on");
  });

  it("gives the row no class while the field uses neither a floating label nor a slot", () => {
    expect(fieldClasses({ label: "City", floatLabel: false, slots: emptyFieldSlots() })).toBe("");
    // a floating label without text floats nothing
    expect(fieldClasses({ floatLabel: "on", slots: emptyFieldSlots() })).toBe("");
    const classes = fieldClasses({
      label: "City",
      floatLabel: "on",
      slots: { default: false, fieldStart: true, fieldEnd: false },
      filled: true,
    }).split(" ");
    expect(classes).toEqual(["any-field-active", "any-field-float", "any-field-float-on", "any-field-has-start", "any-field-filled"]);
  });

  for (const tag of [...SHARED, "any-input-number", "any-input-textarea"]) {
    it(`${tag} floats its label in every variant`, async () => {
      const { root, setProps } = await render(`<${tag}></${tag}>`);
      // InputNumber hands the label to its InputText
      const shadow = () => (root.shadowRoot.querySelector("any-input-text") ?? root).shadowRoot;
      expect(shadow().querySelector(".any-field-label")).toBeNull();
      for (const variant of ["over", "on", "in"]) {
        await setProps({ label: "City", floatLabel: variant });
        expect(shadow().querySelector(".any-field-label").textContent).toBe("City");
        expect(shadow().querySelector(`.any-field-float-${variant}`)).not.toBeNull();
      }
      await setProps({ floatLabel: false });
      expect(shadow().querySelector(".any-field-label")).toBeNull();
      expect(shadow().querySelector("label").textContent).toBe("City");
    });
  }

  for (const tag of SHARED) {
    it(`${tag} renders the slots it has content for`, async () => {
      const { root } = await render(`<${tag}><i slot="fieldStart"></i></${tag}>`);
      expect(root.shadowRoot.querySelector('[part~="fieldStart"] slot[name="fieldStart"]')).not.toBeNull();
      expect(root.shadowRoot.querySelector('[part~="fieldEnd"]')).toBeNull();
    });
  }
});
