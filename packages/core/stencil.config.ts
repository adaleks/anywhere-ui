import { Config } from "@stencil/core";
import { sass } from "@stencil/sass";
import {
  angularOutputTarget,
  ValueAccessorConfig,
} from "@stencil/angular-output-target";
import {
  vueOutputTarget,
  ComponentModelConfig,
} from "@stencil/vue-output-target";
import { reactOutputTarget } from "@stencil/react-output-target";
import { typesOutputTarget } from "@stencil/types-output-target";
import { existsSync, readdirSync, readFileSync } from "fs";
import { basename, dirname, join } from "path";

// Dev builds only need the showcase (`www`); they leave the production `dist`
// output alone so the framework examples can run at the same time.
const isDevBuild = process.argv.includes("--dev");

// The showcase demo components (`src/components/app-showcase/**`) are compiled
// with the library, but they are not part of the published packages. Production
// builds of this config leave them out of `dist`, the docs and every framework
// binding; `stencil.showcase.config.ts` builds the `www` site with them.
// Dev builds (`npm start`, Playwright) always include every component.
const showcaseDir = join(__dirname, "src/components/app-showcase");
const collectTags = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return collectTags(path);
    if (!/\.tsx$/.test(entry.name) || /\.(spec|e2e)\.tsx$/.test(entry.name)) return [];
    const tag = /@Component\(\s*\{[^}]*?\btag:\s*["']([a-z0-9-]+)["']/s.exec(readFileSync(path, "utf8"));
    return tag ? [tag[1]] : [];
  });
export const showcaseTags = collectTags(showcaseDir).sort();

/**
 * The cascade layers of AnywhereUI's CSS (#389). A component's own styles and the
 * global stylesheet (themes, keyframes, the shared `.any-*` classes; Stencil also
 * adopts it into every shadow root) go into `anywhere-ui`, and the `unstyled`
 * reset (`utils/styles.ts`) into `anywhere-ui-unstyled`, both declared first.
 *
 * - In a shadow root everything adopted later through `externalStyles` /
 *   `adoptStyles()` comes after them, so a Pass Through class from Tailwind (in
 *   `@layer utilities`) or plain CSS always overrides the component's look and
 *   the reset, whatever its specificity. Global and component styles keep their
 *   order inside the layer.
 * - In the page any CSS of the app (unlayered, or a layer declared later such as
 *   Tailwind's) overrides the stylesheet: a seed token set on `:root`, or a
 *   Tailwind `hidden` / `gap-*` utility over the stylesheet's own classes. Page
 *   CSS reaches into a shadow root only through `::part()` and inherited
 *   properties, which win there whatever the layers.
 */
export const COMPONENT_LAYERS = "@layer anywhere-ui, anywhere-ui-unstyled;";

const componentsDir = join(__dirname, "src/components");
const globalStyle = join(__dirname, "src/themes/anywhere.global.css");
/** A component stylesheet of a shadow component (the showcase pages and the scoped VirtualScroller keep their CSS as it is). */
const isShadowComponentStyle = (id: string) => {
  const file = id.replace(/\\/g, "/");
  if (!file.startsWith(componentsDir.replace(/\\/g, "/") + "/") || file.includes("/app-showcase/")) return false;
  const source = join(dirname(id), `${basename(id).replace(/\.(s?css)$/, "")}.tsx`);
  return existsSync(source) && /\bshadow:\s*(true|\{)/.test(readFileSync(source, "utf8"));
};
const layerComponentStyles = () => ({
  name: "anywhere-ui-component-layers",
  // a style plugin: without a pluginType Stencil hands the plugin to Rollup
  pluginType: "css",
  transform(code: string, id: string) {
    const isGlobalStyle = id.replace(/\\/g, "/") === globalStyle.replace(/\\/g, "/");
    if (!/\.css$/.test(id) || !(isGlobalStyle || isShadowComponentStyle(id))) return null;
    // an @charset has to stay first, so it cannot go into the layer (the file is UTF-8 anyway)
    const css = code.replace(/@charset\s+[^;]+;\s*/gi, "");
    return { id, code: `${COMPONENT_LAYERS}\n@layer anywhere-ui {\n${css}\n}\n` };
  },
});

const angularValueAccessorBindings: ValueAccessorConfig[] = [
  {
    elementSelectors: [
      "any-dropdown",
      "any-multiselect",
      "any-listbox",
      "any-virtual-scroller",
      "any-radio-group",
      "any-select-button",
      "any-slider",
      "any-rating",
      "any-autocomplete",
      "any-date-picker",
    ],
    event: "valueChange",
    targetAttr: "value",
    type: "select",
  },
  {
    elementSelectors: [
      "any-input-text:not([type=number])",
      "any-input-textarea",
      "any-password",
      "any-input-mask",
      "any-input-otp",
    ],
    event: "valueChange",
    targetAttr: "value",
    type: "text",
  },
  {
    elementSelectors: ["any-checkbox", "any-input-switch", "any-toggle-button"],
    event: "valueChange",
    targetAttr: "checked",
    type: "boolean",
  },
  {
    elementSelectors: ["any-input-number"],
    event: "valueChange",
    targetAttr: "value",
    type: "number",
  },
  {
    elementSelectors: ["any-radio-button"],
    event: "aOnSelect",
    targetAttr: "checked",
    type: "radio",
  },
];

const vueComponentModels: ComponentModelConfig[] = [
  {
    elements: [
      "any-dropdown",
      "any-multiselect",
      "any-listbox",
      "any-input-text",
      "any-input-textarea",
      "any-radio-button",
      "any-radio-group",
      "any-input-number",
      "any-select-button",
      "any-slider",
      "any-autocomplete",
      "any-date-picker",
      "any-password",
      "any-input-mask",
      "any-input-otp",
      "any-rating",
    ],
    event: "valueChange",
    targetAttr: "value",
  },
  {
    elements: ["any-checkbox", "any-input-switch", "any-toggle-button"],
    event: "valueChange",
    targetAttr: "checked",
  },
];

// The showcase site (dev server and `stencil.showcase.config.ts`).
export const showcaseOutputTarget = {
  type: "www" as const,
  serviceWorker: null, // disable service workers
  empty: false,
  baseUrl: "http://localhost:3333",
  copy: [
    { src: "assets" },
    { src: "app" },
    { src: "docs/SHOWCASE_README.md", dest: "README.md" },
    { src: "docs/SHOWCASE_LICENSE", dest: "LICENSE" },
    // read by the release notes page (/release-notes)
    { src: "../../../CHANGELOG.md", dest: "CHANGELOG.md" },
    {
      src: "../../../node_modules/@anywhere-ui/flex/anywhere-flex.css",
      dest: "assets/css/anywhere-flex.css",
    },
    // the CSS framework bridges and the frameworks for the samples on /css-frameworks
    { src: "../css", dest: "css" },
    {
      src: "../../../node_modules/bootstrap/dist/css/bootstrap.min.css",
      dest: "app/frameworks/bootstrap.min.css",
    },
    { src: "../../../node_modules/bulma/css/bulma.min.css", dest: "app/frameworks/bulma.min.css" },
  ],
};

export const config: Config = {
  autoprefixCss: true,
  namespace: "anywhere-ui",
  taskQueue: "async",
  globalStyle: "src/themes/anywhere.global.scss",
  globalScript: "src/global/anywhere-global.ts",
  sourceMap: false,
  extras: {
    initializeNextTick: true,
    scriptDataOpts: true,
  },
  bundles: [
    {
      components: [
        "any-dropdown",
        "any-multiselect",
        "any-listbox",
        "any-input-text",
        "any-input-textarea",
        "any-input-number",
      ],
    },
    { components: ["any-virtual-scroller"] },
    { components: ["any-checkbox"] },
    { components: ["any-input-switch"] },
    { components: ["any-tab-view", "any-tab-panel"] },
    { components: ["any-button"] },
    { components: ["any-badge", "any-badge-overlay"] },
    // the group renders its "+N" avatar
    { components: ["any-avatar", "any-avatar-group"] },
    { components: ["any-ripple-effect"] },
    { components: ["any-radio-button", "any-radio-group"] },
    { components: ["any-overlay"] },
  ],
  plugins: [
    sass({
      injectGlobalPaths: ["src/themes/anywhere.skip.warns.scss"],
      // the theme files still use the legacy `@import` syntax; don't drown the
      // build output in deprecation warnings (migrate to `@use` separately)
      silenceDeprecations: ["import"],
    }),
    // after sass: wraps the global and each shadow component's CSS in the `anywhere-ui` layer
    layerComponentStyles(),
  ],
  excludeComponents: showcaseTags,
  outputTargets: [
    // server-side rendering module (`@anywhere-ui/core/hydrate`, `renderToString`);
    // production only, like the other published outputs
    ...(isDevBuild
      ? []
      : [{ type: "dist-hydrate-script" as const, dir: "hydrate" }]),
    {
      type: "docs-json",
      file: "src/doc/docs.json",
    },
    // Dev builds (dev server, `stencil-test`) write neither `dist` nor
    // `dist/components`: they include the showcase demos and would leave them in
    // the package folder. `dist` always holds the last production build.
    ...(isDevBuild
      ? []
      : [
          {
            type: "dist-custom-elements" as const,
            generateTypeDeclarations: true,
            customElementsExportBehavior: "bundle" as const,
            externalRuntime: false,
          },
          {
            type: "dist" as const,
            esmLoaderPath: "../loader",
            // classic-script CDN entry `dist/anywhere-ui/anywhere-ui.js` (dest is relative to the
            // build dir; the ES5 build that used to provide it is gone)
            copy: [{ src: "../cdn/anywhere-ui.js", dest: "anywhere-ui.js" }],
          },
        ]),

    {
      type: "docs-readme",
      footer: "*Built with love by **AdaleksTech!***",
    },
    // the dev server serves the showcase; production builds it separately
    ...(isDevBuild ? [showcaseOutputTarget] : []),
    // Framework bindings only come from production builds: a dev build includes
    // the showcase components, which must not reach the generated proxies.
    ...(isDevBuild
      ? []
      : [
          angularOutputTarget({
            componentCorePackage: "@anywhere-ui/core",
            directivesProxyFile:
              "../angular/projects/anywhere-ui/src/lib/directives/proxies.ts",
            directivesArrayFile:
              "../angular/projects/anywhere-ui/src/lib/directives/index.ts",
            valueAccessorConfigs: angularValueAccessorBindings,
            // Standalone wrappers on the `dist-custom-elements` build: every
            // component defines itself when imported, so apps can import only
            // what they use (`AnywhereUiModule` re-exports all of them).
            outputType: "standalone",
            customElementsDir: "dist/components",
            esModules: false,
          }),
          vueOutputTarget({
            componentCorePackage: "@anywhere-ui/core",
            proxiesFile: "../vue/src/proxies.ts",
            componentModels: vueComponentModels,
            excludeComponents: ["any-overlay"],
            // Wrappers import and define their own element from `dist/components`
            // (like the Angular and React bindings): apps bundle only the components
            // they use and no lazy loader runs.
            includeImportCustomElements: true,
            customElementsDir: "dist/components",
            // the wrappers' server render writes the props through `ssrProp()`, so the
            // object and array props that read JSON reach the server render (#339)
            ssrPropModule: "./ssr-prop",
          }),
          reactOutputTarget({
            outDir: "../react/src",
            // `components.server.ts` (exported as `@anywhere-ui/react/next`) renders the
            // components with the hydrate module inside React server components and
            // hands them to the client wrappers (`@anywhere-ui/react/next-client`) to hydrate
            hydrateModule: "@anywhere-ui/core/hydrate",
            clientModule: "@anywhere-ui/react/next-client",
            serializeShadowRoot: "declarative-shadow-dom",
            // renders its rows around the children React passes, so it only renders in
            // the browser, after hydration (`next-client.ts`)
            excludeServerSideRenderingFor: ["any-virtual-scroller"],
          }),
          typesOutputTarget({
            svelteTypesPath: "../svelte/src/lib/svelte-native-types.d.ts",
            // JSX types for using the `any-*` tags directly in React 19 (no wrappers):
            // `import "@anywhere-ui/core/dist/types/react-native-types";`
            reactTypesPath: "dist/types/react-native-types.d.ts",
          }),
        ]),
  ],
  devServer: {
    reloadStrategy: "pageReload",
    port: 3333,
    historyApiFallback: { index: "index.html" },
  },
};
