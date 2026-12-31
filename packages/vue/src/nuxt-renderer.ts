import { renderToString } from "@anywhere-ui/core/hydrate";
import type { RendererPlugin } from "nuxt/server";
import { JSON_ATTRIBUTES, LIGHT_DOM_TAGS, SSR_ATTRIBUTES } from "./ssr-metadata";
import { SSR_JSON_MARK } from "./ssr-prop";

interface ServerNode {
  nodeType: number;
  textContent: string | null;
}

interface ServerElement extends ServerNode {
  tagName: string;
  childNodes: ArrayLike<ServerNode>;
  attributes: { length: number; item(index: number): { name: string; value: string } };
  hasAttribute(name: string): boolean;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
}

interface ServerDocument {
  querySelectorAll(selector: string): ArrayLike<ServerElement>;
}

const warned = new Set<string>();

/**
 * Prepares the components before they render on the server:
 *
 * - Vue's server renderer writes a custom element's props under their own names, so HTML
 *   reads `helperText="…"` as `helpertext`: rename those to the component's attribute
 *   (`helper-text`), and drop `modelvalue`, which only the wrapper reads (`v-model` also
 *   sets the component's own prop).
 * - The wrappers write an object or array prop as marked JSON (`ssr-prop.ts`): unmark it for a
 *   prop the component reads from JSON (#339), so the server renders its data, and drop it for
 *   any other.
 * - A component without shadow DOM (VirtualScroller) renders its markup around the children
 *   Vue gave it, so the page no longer matches what Vue hydrates. Such a component with children has to render in the browser only
 *   (`<ClientOnly>`); warn once per tag.
 */
const prepareComponents = (document: ServerDocument) => {
  for (const element of Array.from(document.querySelectorAll("*"))) {
    const tag = element.tagName.toLowerCase();
    if (!tag.startsWith("any-")) continue;

    const attributes = Array.from({ length: element.attributes.length }, (_, index) => element.attributes.item(index));
    for (const { name, value } of attributes) {
      if (value.startsWith(SSR_JSON_MARK)) {
        if (JSON_ATTRIBUTES[tag]?.includes(name)) element.setAttribute(name, value.slice(SSR_JSON_MARK.length));
        else element.removeAttribute(name);
        continue;
      }
      if (name === "modelvalue") {
        element.removeAttribute(name);
        continue;
      }
      const attribute = SSR_ATTRIBUTES[name];
      if (!attribute) continue;
      if (!element.hasAttribute(attribute)) element.setAttribute(attribute, value);
      element.removeAttribute(name);
    }

    if (LIGHT_DOM_TAGS.includes(tag) && !warned.has(tag)) {
      const hasChildren = Array.from(element.childNodes).some(
        (node) => node.nodeType === 1 || (node.nodeType === 3 && !!node.textContent?.trim())
      );
      if (hasChildren) {
        warned.add(tag);
        console.warn(
          `[anywhere-ui] <${tag}> has children and renders into its light DOM, which Vue cannot hydrate: render it inside <ClientOnly>.`
        );
      }
    }
  }
};

/**
 * The renderer plugin `@anywhere-ui/vue/nuxt` registers: it renders the components in the
 * HTML Nuxt produced with the hydrate module, as Declarative Shadow DOM.
 */
const anywhereUIRenderer: RendererPlugin = ({ hooks }) => {
  hooks.hook("render:html", async (html) => {
    const result = await renderToString(html.body.join(""), {
      fullDocument: false,
      serializeShadowRoot: "declarative-shadow-dom",
      prettyHtml: false,
      beforeHydrate: prepareComponents,
    });
    for (const diagnostic of result.diagnostics) {
      if (diagnostic.level === "error") console.error(`[anywhere-ui] ${diagnostic.messageText}`);
    }
    if (result.html !== null) html.body = [result.html];
  });
};

export default anywhereUIRenderer;
