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
import { readdirSync, readFileSync } from "fs";
import { join } from "path";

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
