/**
 * Small replacements for the lodash helpers the components used (`isEqual`,
 * `isEmpty`), with the same semantics, so the whole lodash bundle does not ship
 * with the lazy chunks.
 */

const hasOwn = Object.prototype.hasOwnProperty;
const tagOf = (value: unknown) => Object.prototype.toString.call(value);

const isLength = (value: unknown): value is number =>
  typeof value === "number" && value > -1 && value % 1 === 0 && value <= Number.MAX_SAFE_INTEGER;

// lodash only uses the length of arrays, typed arrays, `arguments` and splice-able objects
const isArrayLikeCollection = (value: object): boolean =>
  isLength((value as { length?: unknown }).length) &&
  (Array.isArray(value) ||
    (ArrayBuffer.isView(value) && !(value instanceof DataView)) ||
    typeof (value as { splice?: unknown }).splice === "function" ||
    tagOf(value) === "[object Arguments]");

/**
 * Like lodash `isEmpty`: `null`/`undefined`, array-likes and strings without a
 * length, maps and sets without entries and objects without own enumerable keys
 * are empty. Numbers, booleans, symbols and functions count as empty too.
 */
export const isEmpty = (value: unknown): boolean => {
  if (value == null) return true;
  if (typeof value === "string") return value.length === 0;
  if (typeof value === "object" && isArrayLikeCollection(value)) {
    return (value as { length: number }).length === 0;
  }
  if (value instanceof Map || value instanceof Set) return value.size === 0;
  if (typeof value === "object") {
    for (const key in value) if (hasOwn.call(value, key)) return false;
    return true;
  }
  return true;
};

/**
 * Like lodash `isEqual`: a deep, SameValueZero comparison of primitives, arrays,
 * plain objects, dates, regular expressions, boxed primitives, maps and sets.
 * Objects created by different constructors are not equal. Cycles are handled.
 */
export const isEqual = (a: unknown, b: unknown): boolean => equal(a, b, []);

const equal = (a: any, b: any, seen: Array<[unknown, unknown]>): boolean => {
  if (a === b || (a !== a && b !== b)) return true;
  if (a == null || b == null) return false;
  const objectA = typeof a === "object";
  const objectB = typeof b === "object";
  if (!objectA && !objectB) return false;

  // as in lodash, a primitive equals its boxed form ("a" and new String("a"))
  const tag = tagOf(a);
  if (tag !== tagOf(b)) return false;

  switch (tag) {
    case "[object Date]":
    case "[object Number]":
    case "[object Boolean]":
      return equal(+a, +b, seen);
    case "[object String]":
      return String(a) === String(b);
    case "[object RegExp]":
      return a.source === b.source && a.flags === b.flags;
  }
  if (!objectA || !objectB) return false;

  for (const [left, right] of seen) if (left === a) return right === b;
  seen.push([a, b]);
  try {
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let index = 0; index < a.length; index++) {
        if (!equal(a[index], b[index], seen)) return false;
      }
      return true;
    }
    if (a instanceof Map) {
      if (a.size !== b.size) return false;
      for (const [key, value] of a) {
        if (!b.has(key) || !equal(value, b.get(key), seen)) return false;
      }
      return true;
    }
    if (a instanceof Set) {
      if (a.size !== b.size) return false;
      for (const value of a) if (!b.has(value)) return false;
      return true;
    }
    const ctorA = a.constructor;
    const ctorB = b.constructor;
    if (
      ctorA !== ctorB &&
      "constructor" in a &&
      "constructor" in b &&
      // `Object`/`Function` from another realm (iframe) still count as plain
      !(typeof ctorA === "function" && ctorA instanceof ctorA && typeof ctorB === "function" && ctorB instanceof ctorB)
    ) {
      return false;
    }
    const keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) return false;
    for (const key of keys) {
      if (!hasOwn.call(b, key) || !equal(a[key], b[key], seen)) return false;
    }
    return true;
  } finally {
    seen.pop();
  }
};
