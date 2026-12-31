/**
 * Reads an object or array prop from its attribute (#339).
 *
 * The hydrate module renders a page from its HTML, so an object or array prop reaches the server
 * render only as an attribute holding JSON (`options='[{"label":"Rome"}]'`). A component reads it
 * with `@AttrDeserialize()`; the browser does the same while it hydrates, so its first render has
 * the data the server rendered with. A property set later wins, as usual.
 *
 * @param value the attribute's text (`null` when it was removed)
 * @param fallback the value for a missing, empty or invalid attribute (the prop's default)
 */
export const parseJsonAttribute = <T>(value: string | null | undefined, fallback: T): T => {
  if (value == null || value.trim() === "") return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    console.warn(`[anywhere-ui] ignored an attribute that is not valid JSON: ${value.slice(0, 80)}`);
    return fallback;
  }
};
