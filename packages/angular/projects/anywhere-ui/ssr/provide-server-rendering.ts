import { DOCUMENT, EnvironmentProviders, inject, makeEnvironmentProviders } from '@angular/core';
import { BEFORE_APP_SERIALIZED } from '@angular/platform-server';
import { JSON_PROPS, LIGHT_DOM_TAGS, SSR_PROPS } from './ssr-metadata';

const warned = new Set<string>();

const hasChildren = (element: Element) =>
  Array.from(element.childNodes).some(
    (node) => node.nodeType === 1 || (node.nodeType === 3 && !!node.textContent?.trim())
  );

/**
 * Prepares the components on the server-rendered page before Angular serializes it:
 *
 * - the wrappers set inputs as properties, which the server DOM does not serialize, so every
 *   string, number and boolean input becomes the component's attribute (`[helperText]` →
 *   `helper-text="…"`) and reaches the server render (`renderAnywhereUI()`); an object or array
 *   input the component reads from JSON (`options`, `items`, `value` of a DataTable, #339) is
 *   written as JSON, so the server renders its data too;
 * - a component without shadow DOM (VirtualScroller) renders its markup around the children
 *   Angular projected into it, which Angular cannot hydrate: such a component with children has to render in the browser only (`@defer`), so
 *   warn once per tag.
 */
const prepareComponents = (document: Document) => {
  for (const element of Array.from(document.querySelectorAll('*'))) {
    const tag = element.localName;
    const props = SSR_PROPS[tag];
    if (!props) continue;

    const json = JSON_PROPS[tag] ?? [];
    for (const [prop, attribute] of Object.entries(props)) {
      if (element.hasAttribute(attribute)) continue;
      const value = (element as unknown as Record<string, unknown>)[prop];
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        element.setAttribute(attribute, String(value));
      } else if (value != null && typeof value === 'object' && json.includes(prop)) {
        element.setAttribute(attribute, JSON.stringify(value));
      }
    }

    if (LIGHT_DOM_TAGS.includes(tag) && !warned.has(tag) && hasChildren(element)) {
      warned.add(tag);
      console.warn(
        `[anywhere-ui] <${tag}> has children and renders into its light DOM, which Angular cannot hydrate: render it in the browser only (@defer).`
      );
    }
  }
};

/**
 * Server-side rendering of the AnywhereUI components, for `app.config.server.ts` next to
 * `provideServerRendering()`. Pass the rendered page through `renderAnywhereUI()` in
 * `server.ts` as well.
 */
export function provideAnywhereUIServerRendering(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: BEFORE_APP_SERIALIZED,
      multi: true,
      useFactory: () => {
        const document = inject(DOCUMENT);
        return () => prepareComponents(document);
      },
    },
  ]);
}
