export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  // renders the AnywhereUI components on the server (Declarative Shadow DOM)
  modules: ["@anywhere-ui/vue/nuxt"],
  css: ["@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css"],
});
