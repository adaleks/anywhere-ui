import { renderToString } from '@anywhere-ui/core/hydrate';

const renderHtml = async (html: string) => {
  const result = await renderToString(html, {
    fullDocument: true,
    serializeShadowRoot: 'declarative-shadow-dom',
    prettyHtml: false,
  });
  for (const diagnostic of result.diagnostics) {
    if (diagnostic.level === 'error') console.error(`[anywhere-ui] ${diagnostic.messageText}`);
  }
  return result.html ?? html;
};

/**
 * Renders the AnywhereUI components of a page Angular rendered on the server with
 * `@anywhere-ui/core/hydrate`, so they arrive as Declarative Shadow DOM and hydrate in the
 * browser. Pass the `Response` from `AngularNodeAppEngine.handle()` (responses that are not
 * HTML pass through unchanged), or an HTML string.
 */
export function renderAnywhereUI(response: Response): Promise<Response>;
export function renderAnywhereUI(html: string): Promise<string>;
export async function renderAnywhereUI(page: Response | string): Promise<Response | string> {
  if (typeof page === 'string') return renderHtml(page);
  if (!page.headers.get('content-type')?.includes('text/html')) return page;

  const headers = new Headers(page.headers);
  headers.delete('content-length');
  return new Response(await renderHtml(await page.text()), {
    status: page.status,
    statusText: page.statusText,
    headers,
  });
}
