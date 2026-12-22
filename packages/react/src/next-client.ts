'use client';

/**
 * `@anywhere-ui/react/next-client`: the client wrappers the server wrappers of
 * `@anywhere-ui/react/next` hydrate into (`clientModule` of the React output
 * target). They are the regular wrappers, except for the components without
 * shadow DOM (`scoped: true`).
 *
 * The wrappers define the custom elements when their module loads, before React
 * hydrates the page, so a component may render while React is still comparing
 * the server HTML. A shadow component only touches its shadow root, but a scoped
 * one renders its markup into its light DOM, which React owns: React reported a
 * hydration mismatch. Here
 * - InputText, InputNumber and InputTextarea keep the markup the server rendered
 *   and leave their light DOM to the component (`dangerouslySetInnerHTML`, which
 *   React does not compare or touch again);
 * - VirtualScroller, which renders its rows around the children React passes,
 *   renders in the browser after hydration.
 *
 * `npm run audit:packages` checks that every scoped component is covered.
 */
import { createElement, forwardRef, useEffect, useState } from 'react';
import * as components from './components';

export * from './components';

/** A scoped component whose light DOM is the component's own markup. */
const ownLightDom = <T>(Component: T): T =>
  forwardRef<unknown, any>((props, ref) =>
    createElement(Component as any, {
      ...props,
      ref,
      suppressHydrationWarning: true,
      dangerouslySetInnerHTML: { __html: '' },
    })
  ) as T;

/** A scoped component that takes children: rendered once the page hydrated. */
const afterHydration = <T>(Component: T): T =>
  forwardRef<unknown, any>((props, ref) => {
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    return hydrated ? createElement(Component as any, { ...props, ref }) : null;
  }) as T;

export const AnyInputText = ownLightDom(components.AnyInputText);
export const AnyInputNumber = ownLightDom(components.AnyInputNumber);
export const AnyInputTextarea = ownLightDom(components.AnyInputTextarea);
export const AnyVirtualScroller = afterHydration(components.AnyVirtualScroller);
