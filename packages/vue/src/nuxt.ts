import { fileURLToPath } from "node:url";
import { addRendererPlugin, defineNuxtModule } from "nuxt/kit";

/**
 * `@anywhere-ui/vue/nuxt`: the Nuxt module for server-side rendering.
 *
 * ```ts
 * // nuxt.config.ts
 * export default defineNuxtConfig({ modules: ["@anywhere-ui/vue/nuxt"] });
 * ```
 *
 * Pages keep using the wrappers from `@anywhere-ui/vue`. The module registers a renderer
 * plugin that passes the HTML Nuxt rendered through `@anywhere-ui/core/hydrate`, so every
 * component arrives as Declarative Shadow DOM and hydrates in the browser, and it tells the
 * Vue compiler that plain `<any-*>` tags are custom elements.
 */
export default defineNuxtModule({
  meta: {
    name: "@anywhere-ui/vue",
    configKey: "anywhereUI",
  },
  setup(_options, nuxt) {
    const compilerOptions = nuxt.options.vue.compilerOptions;
    const isCustomElement = compilerOptions.isCustomElement;
    compilerOptions.isCustomElement = (tag: string) => tag.startsWith("any-") || !!isCustomElement?.(tag);

    addRendererPlugin(fileURLToPath(new URL("./nuxt-renderer.js", import.meta.url)));
  },
});
