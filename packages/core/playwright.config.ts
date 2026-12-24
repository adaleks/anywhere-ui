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

// Slow-frames mode (E2E_SLOW_FRAMES, see src/utils/test/playwright.ts) slows every
// render on purpose, so a heavy page needs longer to get where it is going on a
// loaded runner. The waits get more time; a state that never arrives (a lost focus,
// the wrong tab) still fails.
const slowFrames = Number(process.env.E2E_SLOW_FRAMES) > 0;

export default createConfig({
  testDir: "./src",
  testMatch: "**/*.e2e.ts",
  ...(slowFrames ? { timeout: 60_000, expect: { timeout: 15_000 } } : {}),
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
