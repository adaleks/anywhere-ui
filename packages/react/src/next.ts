/**
 * `@anywhere-ui/react/next`: the wrappers for React server components (Next.js
 * App Router). Each component is rendered on the server with
 * `@anywhere-ui/core/hydrate` (shadow components as Declarative Shadow DOM) and
 * hydrates into its client wrapper from `./next-client`.
 *
 * VirtualScroller is left out of server rendering (`excludeServerSideRenderingFor`
 * in `packages/core/stencil.config.ts`) and renders in the browser after
 * hydration; it is re-exported here so every component imports from one place.
 */
export * from "./components.server";
export { AnyVirtualScroller } from "./next-client";
