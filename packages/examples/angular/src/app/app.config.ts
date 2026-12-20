import {
  ApplicationConfig,
  importProvidersFrom,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { AnywhereUiModule } from '@anywhere-ui/angular';

// The documented setup: AnywhereUiModule.forRoot() registers the components
// through the core loader during application start.
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), importProvidersFrom(AnywhereUiModule.forRoot())],
};
