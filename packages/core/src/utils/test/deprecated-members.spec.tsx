import { describe, it, expect, render, vi } from "@stencil/vitest";
import "../../components/button/button";
import "../../components/checkbox/checkbox";
import "../../components/date-picker/date-picker";
import "../../components/dropdown/dropdown";
import "../../components/input-switch/input-switch";
import "../../components/input-text/input-text";
import "../../components/input-textarea/input-textarea";
import "../../components/multiselect/multiselect";

/**
 * #394: the renamed props and methods keep their old names until 1.0.0. The old member
 * forwards to the new one (src/app/data/deprecated-api.js lists them; audit:api checks the
 * @deprecated tag and that the new member exists).
 */
describe("deprecated members (#394)", () => {
  it("Button getButtonRef() returns what getNativeElement() returns", async () => {
    const { root, setProps } = await render(`<any-button></any-button>`);
    await setProps({ label: "Save" });
    const native = await (root as any).getNativeElement();
    expect(native?.tagName).toBe("BUTTON");
    expect(await (root as any).getButtonRef()).toBe(native);
  });

  it("InputText getInputRef() returns what getNativeElement() returns", async () => {
    const { root } = await render(`<any-input-text></any-input-text>`);
    const native = await (root as any).getNativeElement();
    expect(native?.tagName).toBe("INPUT");
    expect(await (root as any).getInputRef()).toBe(native);
  });

  it("InputTextarea getInputElement() returns what getNativeElement() returns", async () => {
    const { root } = await render(`<any-input-textarea></any-input-textarea>`);
    const native = await (root as any).getNativeElement();
    expect(native?.tagName).toBe("TEXTAREA");
    expect(await (root as any).getInputElement()).toBe(native);
  });

  it("Checkbox inputFocus() focuses like setFocus()", async () => {
    const { root } = await render(`<any-checkbox></any-checkbox>`);
    const input = root.shadowRoot.querySelector("input") as HTMLElement;
    const focus = vi.spyOn(input, "focus");
    await (root as any).inputFocus();
    expect(focus).toHaveBeenCalledTimes(1);
    await (root as any).setFocus();
    expect(focus).toHaveBeenCalledTimes(2);
  });

  it("DatePicker show() / hide() open and close like open() / close()", async () => {
    const { root, waitForChanges } = await render(`<any-date-picker></any-date-picker>`);
    await (root as any).show();
    await waitForChanges();
    expect((root as any).visible).toBe(true);
    await (root as any).hide();
    await waitForChanges();
    expect((root as any).visible).toBe(false);
  });

  for (const tag of ["any-dropdown", "any-multiselect"]) {
    it(`${tag}: isOpened and visible stay in step, and visibleChange reports both`, async () => {
      const { root, setProps, waitForChanges } = await render(`<${tag}></${tag}>`);
      const changes: boolean[] = [];
      root.addEventListener("visibleChange", (event: CustomEvent<boolean>) => changes.push(event.detail));

      await setProps({ visible: true });
      expect((root as any).isOpened).toBe(true);
      await setProps({ visible: false });
      expect((root as any).isOpened).toBe(false);

      // the deprecated prop still opens and closes the panel
      await setProps({ isOpened: true });
      expect((root as any).visible).toBe(true);
      await (root as any).close();
      await waitForChanges();
      expect((root as any).visible).toBe(false);
      expect((root as any).isOpened).toBe(false);

      expect(changes).toEqual([true, false, true, false]);
    });
  }

  it("InputSwitch ariaLabeledBy still labels the switch; ariaLabelledBy wins", async () => {
    const { root, setProps } = await render(`<any-input-switch></any-input-switch>`);
    const labelled = () => root.shadowRoot.querySelector("[aria-labelledby]")?.getAttribute("aria-labelledby");
    await setProps({ ariaLabeledBy: "old-label" });
    expect(labelled()).toBe("old-label");
    await setProps({ ariaLabelledBy: "new-label" });
    expect(labelled()).toBe("new-label");
  });

  it("InputText required sets aria-required, as the deprecated anyAriaRequired does", async () => {
    const { root, setProps } = await render(`<any-input-text></any-input-text>`);
    const input = () => root.shadowRoot.querySelector("input");
    expect(input().hasAttribute("aria-required")).toBe(false);
    await setProps({ required: true });
    expect(input().getAttribute("aria-required")).toBe("true");
    await setProps({ required: false, anyAriaRequired: true });
    expect(input().getAttribute("aria-required")).toBe("true");
    expect(input().required).toBe(false);
  });
});
