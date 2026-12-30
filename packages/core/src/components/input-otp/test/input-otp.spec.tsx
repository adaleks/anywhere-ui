import { describe, it, expect, render } from "@stencil/vitest";
import { config } from "../../../global/config";
import { formValue, recordFormValues } from "../../../utils/test/form";
import "../input-otp";

recordFormValues();

const cellsOf = (root: HTMLElement) => Array.from(root.shadowRoot.querySelectorAll("input")) as HTMLInputElement[];

/** Puts `text` into a cell as the browser would and fires input. */
const typeInto = (cell: HTMLInputElement, text: string) => {
  cell.value = text;
  const event = cell.ownerDocument.createEvent("Event");
  event.initEvent("input", true, false);
  cell.dispatchEvent(event);
};

const keyDown = (cell: HTMLInputElement, key: string) => {
  const event = cell.ownerDocument.createEvent("Event");
  event.initEvent("keydown", true, true);
  Object.assign(event, { key });
  cell.dispatchEvent(event);
  return event;
};

describe("any-input-otp", () => {
  it("renders length cells named by position, with one-time-code on the first", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-otp></any-input-otp>");
    let cells = cellsOf(root);
    expect(cells).toHaveLength(4);
    expect(root.shadowRoot.querySelector('[part~="root"]').getAttribute("role")).toBe("group");
    expect(cells[0].getAttribute("autocomplete")).toBe("one-time-code");
    expect(cells[1].getAttribute("autocomplete")).toBe("off");
    expect(cells[2].getAttribute("aria-label")).toBe("Character 3 of 4");
    expect(cells[0].getAttribute("inputmode")).toBe("text");

    await setProps({ length: 6, integerOnly: true, mask: true });
    await waitForChanges();
    cells = cellsOf(root);
    expect(cells).toHaveLength(6);
    expect(cells[5].getAttribute("aria-label")).toBe("Character 6 of 6");
    expect(cells[0].getAttribute("inputmode")).toBe("numeric");
    expect(cells[0].type).toBe("password");

    const translations = config.get("translations", {});
    config.set("translations", { ...translations, otpCharacter: "Znak {0} od {1}" });
    await setProps({ length: 5 });
    await waitForChanges();
    expect(cellsOf(root)[0].getAttribute("aria-label")).toBe("Znak 1 od 5");
    config.set("translations", translations);
    await setProps({ cellLabel: "Digit {0}" });
    await waitForChanges();
    expect(cellsOf(root)[1].getAttribute("aria-label")).toBe("Digit 2");
  });

  it("types cell by cell, takes a pasted code at once and emits the value and complete", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-otp></any-input-otp>");
    await setProps({ integerOnly: true });
    const changes: (string | null)[] = [];
    const completes: string[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));
    root.addEventListener("aOnComplete", (event: CustomEvent) => completes.push(event.detail.value));
    const cells = cellsOf(root);

    typeInto(cells[0], "1");
    typeInto(cells[1], "x");
    await waitForChanges();
    expect(root.value).toBe("1");
    expect(cells[1].value).toBe("");
    // a later empty cell fills the first empty one (no gaps)
    typeInto(cells[3], "2");
    await waitForChanges();
    expect(root.value).toBe("12");
    expect(cells.map((cell) => cell.value)).toEqual(["1", "2", "", ""]);

    // a paste into the first cell fills every cell, spaces left out
    typeInto(cells[0], "98 76");
    await waitForChanges();
    expect(root.value).toBe("9876");
    expect(cells.map((cell) => cell.value)).toEqual(["9", "8", "7", "6"]);
    expect(changes).toEqual(["1", "12", "9876"]);
    expect(completes).toEqual(["9876"]);

    // a key typed next to a filled cell's character replaces it
    typeInto(cells[1], "85");
    await waitForChanges();
    expect(root.value).toBe("9576");
  });

  it("Backspace and Delete remove a character and move the rest back", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-otp></any-input-otp>");
    await setProps({ value: "1234" });
    const cells = cellsOf(root);
    expect(cells.map((cell) => cell.value)).toEqual(["1", "2", "3", "4"]);

    expect(keyDown(cells[1], "Backspace").defaultPrevented).toBe(true);
    await waitForChanges();
    expect(root.value).toBe("134");
    keyDown(cells[0], "Delete");
    await waitForChanges();
    expect(root.value).toBe("34");
    // Backspace in the empty cell after the code removes the last character
    keyDown(cells[2], "Backspace");
    await waitForChanges();
    expect(root.value).toBe("3");
    // a phone keyboard empties the cell instead
    typeInto(cells[0], "");
    await waitForChanges();
    expect(root.value).toBeNull();
  });

  it("reads a value set by the app, submits it, and leaves it out while disabled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-otp></any-input-otp>");
    await setProps({ name: "code", integerOnly: true, value: "12-34-56" });
    expect(root.value).toBe("1234");
    expect(formValue(root, "code")).toBe("1234");

    await setProps({ value: "" });
    expect(root.value).toBe("");
    expect(cellsOf(root)[0].value).toBe("");

    await setProps({ value: "4321", disabled: true });
    await waitForChanges();
    expect(cellsOf(root).every((cell) => cell.disabled)).toBe(true);
    expect(formValue(root, "code")).toBeNull();
    keyDown(cellsOf(root)[0], "Backspace");
    typeInto(cellsOf(root)[1], "9");
    await waitForChanges();
    expect(root.value).toBe("4321");
  });

  it("wires the validation semantics, readonly, Pass Through and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-input-otp></any-input-otp>");
    await setProps({
      value: "12",
      readonly: true,
      required: true,
      invalid: true,
      helperText: "The code has 4 digits",
      styleClass: "extra",
      pt: { root: { class: "custom-root" }, cell: { class: "custom-cell" }, helper: { "data-x": "1" } },
      unstyled: true,
    });
    await waitForChanges();
    const cells = cellsOf(root);
    const helper = root.shadowRoot.querySelector('[part~="helper"]');
    expect(cells.every((cell) => cell.readOnly && cell.classList.contains("custom-cell"))).toBe(true);
    expect(cells[0].required).toBe(true);
    expect(cells[1].getAttribute("aria-invalid")).toBe("true");
    expect(cells[1].getAttribute("aria-describedby")).toBe(helper.id);
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
    expect(helper.getAttribute("data-x")).toBe("1");
    const rootPart = root.shadowRoot.querySelector('[part~="root"]');
    expect(rootPart.classList.contains("custom-root")).toBe(true);
    expect(rootPart.classList.contains("extra")).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
    // readonly keeps the code
    keyDown(cells[1], "Backspace");
    typeInto(cells[2], "9");
    await waitForChanges();
    expect(root.value).toBe("12");
  });
});
