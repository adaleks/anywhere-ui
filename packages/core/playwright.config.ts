import { devices, expect } from "@playwright/test";
import { matchers, createConfig } from "@stencil/playwright";

// stencil-specific assertions (toHaveClass, toHaveAttribute, ...)
expect.extend(matchers);

// The Stencil dev server serves the www directory as its root, so the entry
// script is at "./build/<namespace>.esm.js". The adapter derives the path from
// the production config, which has no www target (the showcase is built by
// `stencil.showcase.config.ts`), so it is set after `createConfig()`.
const STENCIL_ENTRY_PATH = "./build/anywhere-ui";
process.env.STENCIL_ENTRY_PATH ??= STENCIL_ENTRY_PATH;

export default createConfig({
  testDir: "./src",
  testMatch: "**/*.e2e.ts",
  use: {
    // Stencil's default devServer.address is 0.0.0.0, which the browser cannot
    // load; the dev server is reachable on localhost for the test run.
    baseURL: "http://127.0.0.1:3333",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: "**/*.mobile.e2e.ts",
    },
    {
      // Mobile mode tests (`test/<name>.mobile.e2e.ts`) run on an emulated phone:
      // touch input, `isMobile` and a 412px viewport.
      name: "mobile",
      testMatch: "**/*.mobile.e2e.ts",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    // Stencil's dev server has no /ping endpoint; any 200 on the root is enough
    url: "http://127.0.0.1:3333/",
    timeout: 120_000,
  },
}).then((config) => {
  process.env.STENCIL_ENTRY_PATH = STENCIL_ENTRY_PATH;
  return config;
});
