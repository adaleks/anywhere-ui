/**
 * The mask engine of InputMask, without the DOM.
 *
 * A mask is a list of slots: tokens (`9` a digit, `a` a letter, `*` a letter or
 * a digit) and literals (every other character; `\` makes the next character a
 * literal, so `\9` is a literal 9). A `?` marks the tokens after it as
 * optional. What the user typed is kept as the raw characters of the filled
 * tokens, always a prefix of them (no gaps), so an edit at any caret position
 * is mapped to the raw characters and the text is drawn again from them.
 */

export interface MaskToken {
  kind: "token";
  test: RegExp;
}

export interface MaskLiteral {
  kind: "literal";
  char: string;
}

export type MaskSlot = MaskToken | MaskLiteral;

export interface ParsedMask {
  slots: MaskSlot[];
  /** The index in `slots` of every token, in order. */
  tokenSlots: number[];
  /** How many tokens must be filled for the mask to be complete (the ones before `?`). */
  required: number;
}

const TOKENS: Record<string, RegExp> = {
  "9": /^[0-9]$/,
  a: /^\p{L}$/u,
  "*": /^[\p{L}0-9]$/u,
};

/** Parses a mask such as `(999) 999-9999` or `99/99/9999`. */
export const parseMask = (mask: string | null | undefined): ParsedMask => {
  const slots: MaskSlot[] = [];
  const tokenSlots: number[] = [];
  let required = -1;
  const chars = Array.from(mask ?? "");
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    if (char === "\\" && i + 1 < chars.length) {
      slots.push({ kind: "literal", char: chars[++i] });
    } else if (char === "?" && required < 0) {
      required = tokenSlots.length;
    } else if (TOKENS[char]) {
      tokenSlots.push(slots.length);
      slots.push({ kind: "token", test: TOKENS[char] });
    } else {
      slots.push({ kind: "literal", char });
    }
  }
  return { slots, tokenSlots, required: required < 0 ? tokenSlots.length : required };
};

/** How many tokens there are before the display position `position`. */
export const tokensBefore = (mask: ParsedMask, position: number): number => {
  let count = 0;
  for (const slot of mask.tokenSlots) {
    if (slot < position) count++;
    else break;
  }
  return count;
};

/** The display position of the token `index`, or the end of the text after the last one. */
export const tokenPosition = (mask: ParsedMask, index: number): number =>
  index < mask.tokenSlots.length ? mask.tokenSlots[index] : mask.slots.length;

/**
 * The characters of `text` that fill the tokens from `start` on. Characters
 * that fit no token are left out, so formatted text, a paste with spaces or
 * dashes and raw characters all work; a character equal to the literal before
 * the next token is taken as that literal (`ID-aaa` takes `ID-abc`), unless
 * `literals` is off (raw characters).
 */
export const fit = (mask: ParsedMask, text: string, start = 0, literals = true): string => {
  let token = start;
  let literal = start === 0 ? 0 : mask.tokenSlots[start - 1] + 1;
  let accepted = "";
  for (const char of Array.from(text ?? "")) {
    if (token >= mask.tokenSlots.length) break;
    const next = mask.tokenSlots[token];
    const slot = mask.slots[literal];
    if (literals && literal < next && slot.kind === "literal" && slot.char === char) {
      literal++;
      continue;
    }
    if ((mask.slots[next] as MaskToken).test.test(char)) {
      accepted += char;
      token++;
      literal = next + 1;
    }
  }
  return accepted;
};

/** `head` followed by `tail` on the tokens after it: characters of `tail` that no longer fit their token are dropped. */
const refit = (mask: ParsedMask, head: string, tail: string): string => {
  let raw = head;
  for (const char of Array.from(tail)) {
    if (Array.from(raw).length >= mask.tokenSlots.length) break;
    const slot = mask.slots[mask.tokenSlots[Array.from(raw).length]] as MaskToken;
    if (slot.test.test(char)) raw += char;
  }
  return raw;
};

/** The placeholder character of the empty token at display position `position`. */
const slotCharAt = (slotChar: string, position: number): string => {
  const chars = Array.from(slotChar ?? "");
  if (chars.length > 1) return chars[position] ?? "_";
  return chars[0] ?? "";
};

/**
 * The text of the raw characters: every slot, with the slot character in the
 * empty tokens (`full`), or up to the last filled token, and the literals that
 * follow a complete mask (the value of `unmask: false`).
 */
export const format = (mask: ParsedMask, raw: string, slotChar: string, full: boolean): string => {
  const chars = Array.from(raw ?? "");
  if (!full && !chars.length) return "";
  let end = mask.slots.length;
  if (!full && chars.length < mask.tokenSlots.length) end = mask.tokenSlots[chars.length - 1] + 1;
  let text = "";
  let token = 0;
  for (let position = 0; position < end; position++) {
    const slot = mask.slots[position];
    if (slot.kind === "literal") text += slot.char;
    else text += chars[token++] ?? slotCharAt(slotChar, position);
  }
  return text;
};

/** Whether every required token is filled. */
export const isComplete = (mask: ParsedMask, raw: string): boolean =>
  mask.tokenSlots.length > 0 && Array.from(raw ?? "").length >= mask.required;

export type EditKind = "insert" | "backward" | "forward";

export interface EditResult {
  raw: string;
  /** The caret position in the full text after the edit. */
  caret: number;
}

/**
 * Applies an edit of the full text: the display range `[start, end)` was
 * replaced with `inserted`. Removing only literals with Backspace or Delete
 * removes the token before or after them instead.
 */
export const applyEdit = (
  mask: ParsedMask,
  raw: string,
  start: number,
  end: number,
  inserted: string,
  kind: EditKind,
): EditResult => {
  const chars = Array.from(raw ?? "");
  let rawStart = Math.min(tokensBefore(mask, start), chars.length);
  let rawEnd = Math.min(tokensBefore(mask, end), chars.length);
  if (!inserted && rawStart === rawEnd) {
    if (kind === "backward" && rawStart > 0) rawStart--;
    else if (kind === "forward") rawEnd = Math.min(rawEnd + 1, chars.length);
  }
  const accepted = fit(mask, inserted, rawStart);
  const next = refit(mask, chars.slice(0, rawStart).join("") + accepted, chars.slice(rawEnd).join(""));
  const caretToken = Math.min(rawStart + Array.from(accepted).length, Array.from(next).length);
  return { raw: next, caret: tokenPosition(mask, caretToken) };
};

/**
 * The edit between the text before (`before`) and after (`after`) a change by
 * the browser: the common start and end are kept, the rest was replaced.
 * `anchor` (where the change started, from the selection before it, when
 * known) keeps a change next to equal characters in the right place.
 */
export const diffText = (
  before: string,
  after: string,
  anchor: number | null,
): { start: number; end: number; inserted: string } => {
  let prefix = 0;
  const limit = Math.min(before.length, after.length);
  while (prefix < limit && before[prefix] === after[prefix]) prefix++;
  if (anchor != null) prefix = Math.max(0, Math.min(prefix, anchor));
  let suffix = 0;
  while (
    suffix < before.length - prefix &&
    suffix < after.length - prefix &&
    before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix++;
  }
  return { start: prefix, end: before.length - suffix, inserted: after.slice(prefix, after.length - suffix) };
};
