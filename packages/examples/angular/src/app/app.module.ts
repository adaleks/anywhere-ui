import { Component, NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AnywhereUiModule } from '@anywhere-ui/angular';

import { PlaygroundHost } from './app';

/** NgModule bootstrap: `platformBrowser().bootstrapModule(AppModule)` (open with `?ngmodule`). */
@Component({
  selector: 'app-root',
  template: '',
  standalone: false,
})
export class ModuleApp extends PlaygroundHost {
  protected readonly variant = 'NgModule';
}

@NgModule({
  declarations: [ModuleApp],
  imports: [BrowserModule, AnywhereUiModule.forRoot()],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [ModuleApp],
})
export class AppModule {}
