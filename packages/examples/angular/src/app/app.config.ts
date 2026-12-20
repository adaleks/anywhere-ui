import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideAnywhereUI } from '@anywhere-ui/angular';

// The standalone setup: bootstrapApplication() with provideAnywhereUI(); the
// component wrappers are standalone components (zoneless, the Angular default).
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideAnywhereUI()],
};
