import {
  EnvironmentProviders,
  NgZone,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import type { AnywhereUIConfig } from '@anywhere-ui/core';

import { initializeAnywhereUI } from './app-initialize';
import { ConfigToken } from './providers/config';

/**
 * Sets up AnywhereUI for a standalone Angular application:
 *
 * ```ts
 * bootstrapApplication(App, {
 *   providers: [provideAnywhereUI({ deviceMode: 'auto' })],
 * });
 * ```
 *
 * Then import the components a template uses (`AnyButton`, `AnyDropdown`, …)
 * and, for `ngModel` / reactive forms / Signal Forms, their value accessor
 * (`SelectValueAccessor`, …), or import `AnywhereUiModule` for all of them.
 */
export function provideAnywhereUI(config?: AnywhereUIConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ConfigToken, useValue: config },
    provideAppInitializer(() => initializeAnywhereUI(config, inject(NgZone))),
  ]);
}
