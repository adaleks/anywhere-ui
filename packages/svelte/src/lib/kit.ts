import { renderToString } from "@anywhere-ui/core/hydrate";
import type { Handle } from "@sveltejs/kit/hooks";
import { LIGHT_DOM_TAGS } from "./internal/ssr-metadata";

interface ServerNode {
  nodeType: number;
  textContent: string | null;
}

interface ServerDocument {
  querySelectorAll(selector: string): ArrayLike<{ localName: string; childNodes: ArrayLike<ServerNode> }>;
}

const warned = new Set<string>();

/**
 * A component without shadow DOM (InputText, InputNumber, InputTextarea, VirtualScroller)
 * renders its markup around the children Svelte gave it, which Svelte cannot hydrate: such a
 * component with children has to render in the browser only. Warn once per tag.
 */
const warnLightDomChildren = (document: ServerDocument) => {
  for (const tag of LIGHT_DOM_TAGS) {
    if (warned.has(tag)) continue;
    const withChildren = Array.from(document.querySelectorAll(tag)).some((element) =>
      Array.from(element.childNodes).some(
        (node) => node.nodeType === 1 || (node.nodeType === 3 && !!node.textContent?.trim())
      )
    );
    if (withChildren) {
      warned.add(tag);
      console.warn(
        `[anywhere-ui] <${tag}> has children and renders into its light DOM, which Svelte cannot hydrate: render it in the browser only.`
      );
    }
  }
};

/**
 * Renders the AnywhereUI components of a server-rendered page with
 * `@anywhere-ui/core/hydrate`, so they arrive as Declarative Shadow DOM and hydrate in the
 * browser.
 */
export async function renderAnywhereUI(html: string): Promise<string> {
  const result = await renderToString(html, {
    fullDocument: true,
    serializeShadowRoot: "declarative-shadow-dom",
    prettyHtml: false,
    beforeHydrate: warnLightDomChildren,
  });
  for (const diagnostic of result.diagnostics) {
    if (diagnostic.level === "error") console.error(`[anywhere-ui] ${diagnostic.messageText}`);
  }
  return result.html ?? html;
}

/**
 * The SvelteKit `handle` hook for server-side rendering: it collects the page SvelteKit
 * renders and passes it through `renderAnywhereUI()`.
 *
 * ```ts
 * // src/hooks.server.ts
 * export { handleAnywhereUI as handle } from "@anywhere-ui/svelte/kit";
 * ```
 *
 * Combine it with your own hooks through `sequence()` from `@sveltejs/kit/hooks`.
 */
export const handleAnywhereUI: Handle = ({ event, resolve }) => {
  let page = "";
  return resolve(event, {
    // the page is rendered once it is complete: the components need the whole document
    transformPageChunk: async ({ html, done }) => {
      page += html;
      return done ? renderAnywhereUI(page) : "";
    },
  });
};
