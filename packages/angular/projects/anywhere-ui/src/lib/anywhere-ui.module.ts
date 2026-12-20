import { ModuleWithProviders, NgModule } from '@angular/core';
import type { AnywhereUIConfig } from '@anywhere-ui/core';

import { DIRECTIVES } from './directives';
import { BooleanValueAccessor } from './directives/boolean-value-accessor';
import { NumericValueAccessor } from './directives/number-value-accessor';
import { RadioValueAccessor } from './directives/radio-value-accessor';
import { SelectValueAccessor } from './directives/select-value-accessor';
import { TextValueAccessor } from './directives/text-value-accessor';
import { provideAnywhereUI } from './provide-anywhere-ui';

/** The `ControlValueAccessor`s for `ngModel`, reactive forms and Signal Forms. */
export const ANYWHERE_UI_VALUE_ACCESSORS = [
  BooleanValueAccessor,
  NumericValueAccessor,
  RadioValueAccessor,
  SelectValueAccessor,
  TextValueAccessor,
] as const;

/** Every generated component wrapper (standalone components). */
export const ANYWHERE_UI_COMPONENTS = DIRECTIVES;

/**
 * Every AnywhereUI component and value accessor, for NgModule-based apps (or
 * a standalone component that wants all of them). The wrappers are standalone
 * components generated from the components, so this list never falls behind.
 *
 * ```ts
 * @NgModule({ imports: [AnywhereUiModule.forRoot({ deviceMode: 'auto' })] })
 * export class AppModule {}
 * ```
 */
@NgModule({
  imports: [...DIRECTIVES, ...ANYWHERE_UI_VALUE_ACCESSORS],
  exports: [...DIRECTIVES, ...ANYWHERE_UI_VALUE_ACCESSORS],
})
export class AnywhereUiModule {
  /** Imports the components and applies the configuration once, in the root module. */
  static forRoot(config?: AnywhereUIConfig): ModuleWithProviders<AnywhereUiModule> {
    return {
      ngModule: AnywhereUiModule,
      providers: [provideAnywhereUI(config)],
    };
  }
}
