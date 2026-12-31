// The object and array props a component reads from a JSON attribute (#339).
//
// Stencil gives a prop an attribute only when its type is a primitive, unless the component
// reads the attribute itself with `@AttrDeserialize()`: an object or array prop with an
// attribute in `docs.json` (`any-dropdown`'s `options`) therefore takes JSON
// (`parseJsonAttribute()` in core's `utils/json-attribute.ts`). The server integrations of the
// bindings write such a prop's value as that JSON, so the server render gets the data, and
// `npm run test:ssr` has a sample for every one of them (`JSON_SAMPLES`).

/** A type the attribute carries as JSON: an array or object type, not a union with a primitive. */
const isObjectType = (type) => {
  const text = type.replace(/\s+/g, " ").trim();
  if (text.includes(" | ")) return false;
  return text.endsWith("[]") || text.startsWith("{") || /^(Record|Array)</.test(text);
};

/** Whether a `docs.json` prop takes JSON in its attribute. */
export const isJsonProp = (prop) => Boolean(prop.attr) && isObjectType(prop.type);

/** Per component tag, the names of its JSON props (components without any are left out). */
export const jsonProps = (components) =>
  Object.fromEntries(
    components
      .map((component) => [component.tag, component.props.filter(isJsonProp).map((prop) => prop.name).sort()])
      .filter(([, names]) => names.length)
      .sort(([a], [b]) => a.localeCompare(b))
  );
