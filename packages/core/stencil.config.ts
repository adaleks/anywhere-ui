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

// Dev builds only need the showcase; keep the production `dist` output (and its
// lazy loader chunks) so the framework examples can run at the same time.
const isDevBuild = process.argv.includes("--dev");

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
    ],
    event: "valueChange",
    targetAttr: "value",
    type: "select",
  },
  {
    elementSelectors: [
      "any-input-text:not([type=number])",
      "any-input-textarea",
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

export const config: Config = {
  autoprefixCss: true,
  namespace: "anywhere-ui",
  taskQueue: "async",
  globalStyle: "src/themes/anywhere.global.scss",
  globalScript: "src/global/anywhere-global.ts",
  buildEs5: "prod",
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
  outputTargets: [
    // {
    //   type: "dist-hydrate-script",
    // },
    {
      type: "docs-json",
      file: "src/doc/docs.json",
    },
    {
      type: "dist-custom-elements",
      generateTypeDeclarations: true,
      customElementsExportBehavior: "bundle",
      externalRuntime: false,
      // keep the production custom-elements output when running the dev server
      empty: !isDevBuild,
    },
    ...(isDevBuild
      ? []
      : [
          {
            type: "dist" as const,
            esmLoaderPath: "../loader",
          },
        ]),

    {
      type: "docs-readme",
      footer: "*Built with love by **AdaleksTech!***",
    },
    {
      type: "www",
      serviceWorker: null, // disable service workers
      empty: false,
      baseUrl: "http://localhost:3333",
      copy: [
        { src: "assets" },
        { src: "app" },
        { src: "docs/SHOWCASE_README.md", dest: "README.md" },
        { src: "docs/SHOWCASE_LICENSE", dest: "LICENSE" },
        {
          src: "../../../node_modules/@anywhere-ui/flex/anywhere-flex.css",
          dest: "assets/css/anywhere-flex.css",
        },
      ],
    },
    angularOutputTarget({
      componentCorePackage: "@anywhere-ui/core",
      directivesProxyFile:
        "../angular/projects/anywhere-ui/src/lib/directives/proxies.ts",
      directivesArrayFile:
        "../angular/projects/anywhere-ui/src/lib/directives/index.ts",
      valueAccessorConfigs: angularValueAccessorBindings,
      outputType: "component",
    }),
    vueOutputTarget({
      componentCorePackage: "@anywhere-ui/core",
      proxiesFile: "../vue/src/proxies.ts",
      componentModels: vueComponentModels,
      excludeComponents: ["any-overlay"],
    }),
    reactOutputTarget({
      outDir: "../react/src",
    }),
    typesOutputTarget({
      svelteTypesPath: "../svelte/src/lib/svelte-native-types.d.ts",
    }),
  ],
  devServer: {
    reloadStrategy: "pageReload",
    port: 3333,
    historyApiFallback: { index: "index.html" },
  },
};
