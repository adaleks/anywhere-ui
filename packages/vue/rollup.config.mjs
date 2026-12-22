import terser from "@rollup/plugin-terser";

// `@anywhere-ui/vue` (`index`), the Nuxt module `@anywhere-ui/vue/nuxt` (`nuxt`) and the
// renderer plugin it registers (`nuxt-renderer`, which renders the page's components with
// `@anywhere-ui/core/hydrate`).
const input = {
  index: "dist-transpiled/index.js",
  nuxt: "dist-transpiled/nuxt.js",
  "nuxt-renderer": "dist-transpiled/nuxt-renderer.js",
};

export default {
  input,
  output: [
    {
      dir: "dist",
      entryFileNames: "[name].js",
      chunkFileNames: "[name]-[hash].js",
      format: "esm",
      sourcemap: true,
    },
    {
      dir: "dist",
      entryFileNames: "[name].min.js",
      chunkFileNames: "[name]-[hash].min.js",
      format: "esm",
      sourcemap: true,
      plugins: [terser()],
    },
  ],
  external: (id) =>
    /^(@anywhere-ui\/core|@stencil\/vue-output-target|vue|vue-router|nuxt)(\/|$)/.test(id) ||
    id.startsWith("node:"),
};
