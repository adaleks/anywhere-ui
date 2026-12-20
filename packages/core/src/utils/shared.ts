/**
 * Page-wide state shared by every AnywhereUI build loaded on the page.
 *
 * The package ships more than one build: the lazy-loaded `dist` (what
 * `import … from "@anywhere-ui/core"` and the loader resolve to) and the
 * `dist/components` custom-elements build the React, Angular and Svelte
 * bindings import. Each build carries its own copy of every module, so a
 * module-level singleton would exist once per build: `toast.show()`,
 * `setDeviceMode()` or `setupConfig()` from one build would never reach the
 * components defined by the other. Singletons that the public API exposes
 * are therefore kept on `globalThis` and created once, by whichever build
 * asks first.
 */
const SHARED_KEY = "__anywhereUI";

export const shared = <T>(name: string, create: () => T): T => {
  const root: any = typeof globalThis !== "undefined" ? globalThis : {};
  const store = (root[SHARED_KEY] ??= {});
  if (!(name in store)) {
    store[name] = create();
  }
  return store[name] as T;
};
