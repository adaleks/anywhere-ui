/**
 * The `ssrProp()` of the wrappers' server render (`ssrPropModule` of the Vue output target, #339).
 *
 * Vue's server renderer drops objects and arrays, so the wrappers pass every prop Stencil does not
 * read as a plain attribute through `ssrProp()` and write the result under the prop's attribute
 * name. An object or array comes back as marked JSON: the Nuxt renderer (`nuxt-renderer.ts`) keeps
 * it, unmarked, for a prop the component reads from JSON (`options`, `items`, a DataTable's
 * `value`) and drops it for any other (`pt`, `anyStyle`), which only reach the component in the
 * browser.
 */
export const SSR_JSON_MARK = "anywhere-ui-json:";

export const ssrProp = (value: unknown): string | undefined => {
  if (value == null || typeof value === "function" || typeof value === "symbol") return undefined;
  if (typeof value === "object") {
    try {
      return SSR_JSON_MARK + JSON.stringify(value);
    } catch {
      return undefined;
    }
  }
  return String(value);
};
