import { Config } from "@stencil/core";
import { config as libraryConfig, showcaseOutputTarget } from "./stencil.config";

// Production build of the showcase site (`www`, deployed to GitHub Pages).
// It compiles every component, the demo components included; the library build
// (`stencil.config.ts`) leaves the demos out of the published packages.
export const config: Config = {
  ...libraryConfig,
  excludeComponents: [],
  outputTargets: [showcaseOutputTarget],
};
