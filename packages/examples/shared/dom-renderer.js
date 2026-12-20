/**
 * A small reconciler for the preview trees, used by the chapters that do not
 * have a virtual DOM of their own (vanilla custom elements, Angular dynamic
 * components). A node keeps its element while its tag and child structure stay
 * the same; only changed props are written, like a framework would do.
 *
 * factory.create(node, childNodes) must return
 *   { element, set(key, value), listen(name, handler), destroy() }
 * and is responsible for placing `childNodes` inside the element (Angular
 * projects them at creation time, which is why children are created first).
 */
export function createDomRenderer(host, factory) {
  let mounted = [];

  const sameShape = (instance, node) => {
    if (typeof node === "string") return instance.text !== undefined;
    if (instance.text !== undefined || instance.tag !== node.tag) return false;
    const children = node.children ?? [];
    return (
      children.length === instance.children.length &&
      children.every((child, index) => sameShape(instance.children[index], child))
    );
  };

  const create = (node) => {
    if (typeof node === "string") {
      return { text: node, element: document.createTextNode(node) };
    }
    const children = (node.children ?? []).map(create);
    const instance = factory.create(
      node,
      children.map((child) => child.element)
    );
    const handlers = new Map();
    const record = { ...instance, tag: node.tag, children, props: {}, handlers };
    patch(record, node);
    return record;
  };

  const patch = (record, node) => {
    if (typeof node === "string") {
      if (record.text !== node) {
        record.text = node;
        record.element.textContent = node;
      }
      return;
    }
    const next = node.props ?? {};
    for (const key of Object.keys(record.props)) {
      if (!(key in next)) record.set(key, undefined);
    }
    for (const [key, value] of Object.entries(next)) {
      if (!(key in record.props) || record.props[key] !== value) record.set(key, value);
    }
    record.props = { ...next };
    for (const [name, handler] of Object.entries(node.on ?? {})) {
      if (!record.handlers.has(name)) {
        record.listen(name, (event) => record.handlers.get(name)?.(event));
      }
      record.handlers.set(name, handler);
    }
    for (const name of [...record.handlers.keys()]) {
      if (!(name in (node.on ?? {}))) record.handlers.set(name, undefined);
    }
    (node.children ?? []).forEach((child, index) => patch(record.children[index], child));
  };

  const destroy = (record) => {
    record.children?.forEach(destroy);
    if (record.destroy) record.destroy();
    else record.element.remove();
  };

  return {
    update(nodes) {
      if (
        nodes.length === mounted.length &&
        nodes.every((node, index) => sameShape(mounted[index], node))
      ) {
        nodes.forEach((node, index) => patch(mounted[index], node));
        return;
      }
      // Structure changed: keep the nodes whose shape still matches by
      // position and rebuild the rest in place.
      const next = nodes.map((node, index) => {
        const previous = mounted[index];
        if (previous && sameShape(previous, node)) {
          patch(previous, node);
          return previous;
        }
        const created = create(node);
        if (previous) {
          previous.element.replaceWith(created.element);
          destroy(previous);
        } else {
          host.append(created.element);
        }
        return created;
      });
      mounted.slice(nodes.length).forEach(destroy);
      mounted = next;
    },
    unmount() {
      mounted.forEach(destroy);
      mounted = [];
    },
  };
}

const ATTRIBUTE_KEYS = new Set(["class", "slot", "id", "tabindex", "role", "title", "style"]);

/** Writes a prop the way a template would: attributes for strings on native
 * elements and for global attributes, properties for everything else. */
export const setElementProp = (element, key, value) => {
  const native = !element.localName.includes("-");
  if (ATTRIBUTE_KEYS.has(key) || key.startsWith("aria-") || key.startsWith("data-") || (native && typeof value !== "object" && !(key in element))) {
    if (value == null || value === false) element.removeAttribute(key);
    else element.setAttribute(key, value === true ? "" : String(value));
    return;
  }
  element[key] = value;
};
