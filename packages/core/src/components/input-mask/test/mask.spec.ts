import { describe, it, expect } from "vitest";
import { applyEdit, diffText, fit, format, isComplete, parseMask, tokenPosition, tokensBefore } from "../mask";

const PHONE = parseMask("(999) 999-9999");

describe("input-mask engine", () => {
  it("parses tokens, literals, escapes and the optional part", () => {
    const mask = parseMask("aa-9?9 \\9*");
    expect(mask.slots.map((slot) => (slot.kind === "token" ? "T" : slot.char)).join("")).toBe("TT-TT 9T");
    expect(mask.tokenSlots).toEqual([0, 1, 3, 4, 7]);
    expect(mask.required).toBe(3);
    expect(PHONE.required).toBe(10);
    expect(tokensBefore(PHONE, 6)).toBe(3);
    expect(tokenPosition(PHONE, 3)).toBe(6);
    expect(tokenPosition(PHONE, 10)).toBe(14);
  });

  it("fits raw, formatted and pasted text and leaves out what does not fit", () => {
    expect(fit(PHONE, "5551234567")).toBe("5551234567");
    expect(fit(PHONE, "(555) 123-4567")).toBe("5551234567");
    expect(fit(PHONE, "+ 555 12 x 34567 999")).toBe("5551234567");
    expect(fit(PHONE, "(555) 12_-____")).toBe("55512");
    const id = parseMask("ID-***");
    expect(fit(id, "ID-a1b")).toBe("a1b");
    expect(fit(id, "IDX", 0, false)).toBe("IDX");
    // letters are any script, not only a-z
    expect(fit(parseMask("aaa"), "ŠĐž1")).toBe("ŠĐž");
  });

  it("formats the whole mask with slot characters, or the value up to the last typed one", () => {
    expect(format(PHONE, "555", "_", true)).toBe("(555) ___-____");
    expect(format(PHONE, "555", "_", false)).toBe("(555");
    expect(format(PHONE, "5551234567", "_", false)).toBe("(555) 123-4567");
    expect(format(PHONE, "", "_", false)).toBe("");
    expect(format(parseMask("99/99/9999"), "12", "mm/dd/yyyy", true)).toBe("12/dd/yyyy");
    const extension = parseMask("999-9999? x999");
    expect(isComplete(extension, "5551234")).toBe(true);
    expect(isComplete(extension, "555123")).toBe(false);
    expect(format(extension, "5551234", "_", false)).toBe("555-1234");
    expect(format(extension, "55512349", "_", false)).toBe("555-1234 x9");
  });

  it("maps typing, Backspace and Delete at any caret to the typed characters", () => {
    // typing after the last character skips the literals
    expect(applyEdit(PHONE, "555", 6, 6, "1", "insert")).toEqual({ raw: "5551", caret: 7 });
    // typing past the typed characters lands right after them (no gaps)
    expect(applyEdit(PHONE, "55", 10, 10, "1", "insert")).toEqual({ raw: "551", caret: 6 });
    // typing in the middle moves the rest along
    expect(applyEdit(PHONE, "5551234", 2, 2, "9", "insert").raw).toBe("59551234");
    // a letter does not fit a digit
    expect(applyEdit(PHONE, "555", 6, 6, "x", "insert")).toEqual({ raw: "555", caret: 6 });
    // Backspace over the literals ") " removes the digit before them
    expect(applyEdit(PHONE, "5551", 4, 6, "", "backward")).toEqual({ raw: "551", caret: 3 });
    // Delete on a literal removes the digit after it
    expect(applyEdit(PHONE, "5551", 4, 5, "", "forward")).toEqual({ raw: "555", caret: 6 });
    // a selection is replaced by a paste
    expect(applyEdit(PHONE, "5551234567", 0, 14, "(212) 555-0100", "insert").raw).toBe("2125550100");
  });

  it("finds the change between two texts next to equal characters", () => {
    expect(diffText("(555) ___-____", "(555) 5___-____", 6)).toEqual({ start: 6, end: 6, inserted: "5" });
    expect(diffText("(555) ___-____", "(5555) ___-____", 2)).toEqual({ start: 2, end: 2, inserted: "5" });
    expect(diffText("(555) 12_-____", "(555) 1_-____", 7)).toEqual({ start: 7, end: 8, inserted: "" });
  });
});
