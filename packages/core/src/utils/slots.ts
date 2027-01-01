import { Build } from "@stencil/core";

/** Whether each of the named slots, and the default slot, has content in the light DOM. */
export type FilledSlots<T extends string> = Record<T | "default", boolean>;

/** Every slot empty: the state before the light DOM is read. */
export const emptySlots = <T extends string>(names: readonly T[]): FilledSlots<T> => {
  const empty = { default: false } as FilledSlots<T>;
  for (const name of names) empty[name] = false;
  return empty;
};

/**
 * Which slots have content among the host's children: an element in a named
 * slot fills it, an element without `slot` or a text node that is not blank
 * fills the default slot. It reads the light DOM, so it works on the server too.
 */
export const filledSlots = <T extends string>(host: HTMLElement, names: readonly T[]): FilledSlots<T> => {
  const filled = emptySlots(names);
  Array.from(host.childNodes).forEach((node) => {
    if (node.nodeType === 3 /* text */) {
      if (node.textContent.trim()) filled.default = true;
      return;
    }
    if (node.nodeType !== 1 /* element */) return;
    const slot = (node as Element).getAttribute("slot");
    if (!slot) filled.default = true;
    else if ((names as readonly string[]).includes(slot)) filled[slot as T] = true;
  });
  return filled;
};

/** Whether two results of `filledSlots` differ, so a component re-renders only on a real change. */
export const slotsChanged = <T extends string>(current: FilledSlots<T>, next: FilledSlots<T>): boolean =>
  (Object.keys(next) as (T | "default")[]).some((name) => next[name] !== current[name]);

/**
 * Calls `read` when the host's light DOM changes in a way that can fill or
 * empty a slot: children added or removed, a `slot` attribute changed and text
 * edited in place (`slotchange` misses the last two). Browser only; returns the
 * observer to disconnect, or `null`.
 */
export const observeSlots = (host: HTMLElement, read: () => void): MutationObserver | null => {
  if (!Build.isBrowser || typeof MutationObserver === "undefined") return null;
  const observer = new MutationObserver(read);
  observer.observe(host, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["slot"] });
  return observer;
};
