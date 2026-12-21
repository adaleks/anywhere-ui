import { App, Plugin } from "vue";
import { AnywhereUIConfig, setupConfig } from "@anywhere-ui/core";

/**
 * Optional plugin that applies the global AnywhereUI configuration.
 *
 * The component wrappers define their own custom element from
 * `@anywhere-ui/core/dist/components` when they are imported, so the plugin no
 * longer registers anything: apps bundle only the components they use. To use
 * plain `<any-*>` tags in templates without the wrappers, call
 * `defineCustomElements()` from `@anywhere-ui/core/dist/components` once.
 */
export const AnywhereUIVue: Plugin = {
  install(_: App, config: AnywhereUIConfig = {}) {
    setupConfig(config);
  },
};
