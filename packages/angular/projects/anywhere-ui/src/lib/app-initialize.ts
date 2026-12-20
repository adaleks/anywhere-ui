import { NgZone } from '@angular/core';
import type { AnywhereUIConfig } from '@anywhere-ui/core';
// The components build the wrappers use: importing `@anywhere-ui/core` would
// add its lazy-loading runtime to the app for nothing.
import { setupConfig } from '@anywhere-ui/core/dist/components';

/**
 * Applies the AnywhereUI configuration when the Angular app starts.
 *
 * The components come from the `dist/components` build and register
 * themselves when their wrapper is loaded, so no loader runs here. The
 * configuration is shared by every AnywhereUI build on the page, so
 * `setupConfig` from `@anywhere-ui/core` configures them too.
 */
export const initializeAnywhereUI = (config: AnywhereUIConfig | undefined, zone: NgZone): void => {
  // server rendering: the components are configured in the browser
  if (typeof window === 'undefined') {
    return;
  }
  setupConfig({
    ...config,
    _zoneGate: (h: any) => zone.run(h),
  });
};
