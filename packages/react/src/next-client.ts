'use client';

/**
 * `@anywhere-ui/react/next-client`: the client wrappers the server wrappers of
 * `@anywhere-ui/react/next` hydrate into (`clientModule` of the React output
 * target). They are the regular wrappers, except for the components without
 * shadow DOM.
 *
 * The wrappers define the custom elements when their module loads, before React
 * hydrates the page, so a component may render while React is still comparing
 * the server HTML. A shadow component only touches its shadow root (the children
 * React passes, such as a `slot="start"` icon, stay React's), but a component
 * without one renders its markup into its light DOM, which React owns. Here
 * VirtualScroller, which renders its rows around the children React passes,
 * renders in the browser after hydration.
 *
 * `npm run audit:packages` checks that every scoped component is covered.
 */
import { createElement, forwardRef, useEffect, useState } from 'react';
import * as components from './components';

export * from './components';

/** A scoped component that takes children: rendered once the page hydrated. */
const afterHydration = <T>(Component: T): T =>
  forwardRef<unknown, any>((props, ref) => {
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    return hydrated ? createElement(Component as any, { ...props, ref }) : null;
  }) as T;

export const AnyVirtualScroller = afterHydration(components.AnyVirtualScroller);
