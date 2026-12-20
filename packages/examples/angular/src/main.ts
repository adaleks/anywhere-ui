import { bootstrapApplication, platformBrowser } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// `?ngmodule` runs the same playground in an NgModule app, so the parity test
// covers both ways of setting up @anywhere-ui/angular; `?forms` opens the
// ngModel / reactive forms / Signal Forms check. Both load on demand, like
// lazy routes, so the default (standalone) playground carries only its code.
const params = new URLSearchParams(location.search);
const bootstrap = params.has('ngmodule')
  ? import('./app/app.module').then(({ AppModule }) => platformBrowser().bootstrapModule(AppModule))
  : params.has('forms')
    ? import('./app/forms-check').then(({ FormsCheck }) => bootstrapApplication(FormsCheck, appConfig))
    : bootstrapApplication(App, appConfig);

bootstrap.catch((err) => console.error(err));
