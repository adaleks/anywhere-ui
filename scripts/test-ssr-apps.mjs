// Framework SSR smoke apps (`packages/ssr/*`), run after `npm run build`.
//
// Each app is built and started in production mode. The check then:
// 1. reads the raw HTML the server sends and expects the components in it as
//    Declarative Shadow DOM (or the light DOM markup of a scoped component);
// 2. opens the page in Chromium with JavaScript disabled: the server markup
//    alone must already draw the components;
// 3. opens it with JavaScript: every component hydrates without console errors
//    (framework hydration mismatches are console errors) and without rendering
//    its content twice, and a component wired to framework state reacts to
//    clicks and typing.
//
// `node scripts/test-ssr-apps.mjs next` (or `nuxt`) runs a single app.
import { execFileSync, spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
import { chromium } from "@playwright/test";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const npmCli = process.env.npm_execpath;

// Components the smoke pages render on the server. `dsd` are shadow components
// (expected as `<template shadowrootmode>`), `light` render their markup in the
// light DOM (`scoped` or no shadow DOM).
const SERVER_COMPONENTS = {
  dsd: [
    "any-button",
    "any-tag",
    "any-badge",
    "any-checkbox",
    "any-progress-bar",
    "any-skeleton",
    "any-radio-group",
    "any-radio-button",
    "any-accordion",
    "any-accordion-panel",
    "any-tab-view",
    "any-date-picker",
  ],
  light: ["any-input-text"],
};

const APPS = {
  next: {
    workspace: "@anywhere-ui/ssr-next",
    dir: "packages/ssr/next",
    start: (port) => [join(repoRoot, "node_modules/next/dist/bin/next"), "start", "-p", String(port)],
  },
  nuxt: {
    workspace: "@anywhere-ui/ssr-nuxt",
    dir: "packages/ssr/nuxt",
    // the Nitro node server reads PORT (and HOST) from the environment
    start: () => [join(repoRoot, "packages/ssr/nuxt/.output/server/index.mjs")],
  },
  angular: {
    workspace: "@anywhere-ui/ssr-angular",
    dir: "packages/ssr/angular",
    // the Express server reads PORT from the environment
    start: () => [join(repoRoot, "packages/ssr/angular/dist/ssr-angular/server/server.mjs")],
  },
};

const selected = process.argv.slice(2);
const apps = Object.entries(APPS).filter(([name]) => !selected.length || selected.includes(name));
if (!apps.length) {
  console.error(`[ssr-apps] unknown app(s) ${selected.join(", ")}; known: ${Object.keys(APPS).join(", ")}`);
  process.exit(1);
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const stop = (child) => {
  if (child.exitCode !== null) return;
  if (process.platform === "win32") {
    try {
      execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } catch {
      // already gone
    }
  } else {
    child.kill("SIGTERM");
  }
};

const waitForServer = async (url, child, output) => {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`the server exited (${child.exitCode}):\n${output.join("")}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`the server did not answer within 60s:\n${output.join("")}`);
};

const failures = [];
const passed = [];
const browser = await chromium.launch();

try {
  for (const [name, app] of apps) {
    const fail = (message) => failures.push(`${name}: ${message}`);
    console.log(`[ssr-apps] ${name}: building ${app.workspace}`);
    execFileSync(process.execPath, [npmCli, "-w", app.workspace, "run", "build"], {
      cwd: repoRoot,
      stdio: ["ignore", "ignore", "inherit"],
    });

    const port = await freePort();
    const url = `http://127.0.0.1:${port}/`;
    const output = [];
    const server = spawn(process.execPath, app.start(port), {
      cwd: join(repoRoot, app.dir),
      env: { ...process.env, NODE_ENV: "production", PORT: String(port), HOST: "127.0.0.1" },
    });
    server.stdout.on("data", (chunk) => output.push(String(chunk)));
    server.stderr.on("data", (chunk) => output.push(String(chunk)));

    try {
      await waitForServer(url, server, output);

      // 1. the HTML the server sends
      const html = await (await fetch(url)).text();
      for (const tag of SERVER_COMPONENTS.dsd) {
        if (!new RegExp(`<${tag}[\\s>][^>]*>\\s*<template shadowrootmode="open"`).test(html)) {
          fail(`server HTML has no Declarative Shadow DOM for <${tag}>`);
        }
      }
      for (const tag of SERVER_COMPONENTS.light) {
        // the host is followed by the markup the component rendered into it
        if (!new RegExp(`<${tag}[\\s>][^>]*>(?:<!--[^>]*-->)?\\s*<div[^>]*class="[^"]*\\bany-`).test(html)) {
          fail(`server HTML has no rendered markup for <${tag}>`);
        }
      }
      if (!html.includes("Clicked 0")) fail("server HTML misses the client component's initial state");
      // a camelCase prop (`helperText`) reaches the server render
      if (!/<small[^>]*>(?:<!--[^>]*-->)?Rendered on the server<\/small>/.test(html)) {
        fail("server HTML has no InputText helper text (a camelCase prop did not reach the server render)");
      }

      // 2. no JavaScript: the server markup draws the components
      const staticContext = await browser.newContext({ javaScriptEnabled: false });
      const staticPage = await staticContext.newPage();
      await staticPage.goto(url, { waitUntil: "load" });
      const unpainted = await staticPage.evaluate((tags) =>
        tags.filter((tag) => {
          const host = document.querySelector(tag);
          const box = host?.getBoundingClientRect();
          return !host?.shadowRoot || !box || box.width === 0 || box.height === 0;
        }),
      SERVER_COMPONENTS.dsd);
      for (const tag of unpainted) fail(`without JavaScript <${tag}> has no shadow root or no size`);
      await staticContext.close();

      // 3. hydration and interaction
      const context = await browser.newContext();
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await page.goto(url, { waitUntil: "load" });
      await page
        .waitForFunction(
          () => [...document.querySelectorAll("main *")].filter((el) => el.tagName.startsWith("ANY-")).every((el) => el.classList.contains("hydrated")),
          null,
          { timeout: 20_000 }
        )
        .catch(() => fail("not every component hydrated within 20s"));

      const duplicated = await page.evaluate(() =>
        [...document.querySelectorAll("main *")]
          .filter((el) => el.tagName.startsWith("ANY-") && el.shadowRoot)
          .filter((el) => {
            const first = el.shadowRoot.querySelector(":scope > :not(style)");
            if (!first?.getAttribute("class")) return false;
            return el.shadowRoot.querySelectorAll(`:scope > ${first.tagName.toLowerCase()}[class="${first.getAttribute("class")}"]`).length > 1;
          })
          .map((el) => el.tagName.toLowerCase())
      );
      for (const tag of duplicated) fail(`<${tag}> rendered its content twice after hydration`);

      const state = page.locator("#state");
      await page.locator("#increment").click();
      await page.locator("#increment").click();
      await page.locator("#name input").fill("Grace");
      try {
        await page.waitForFunction(
          () => document.querySelector("#state")?.textContent?.replace(/\s+/g, " ").trim() === "count=2 name=Grace",
          null,
          { timeout: 5_000 }
        );
      } catch {
        fail(`state after two clicks and typing is "${(await state.textContent())?.replace(/\s+/g, " ").trim()}", expected "count=2 name=Grace"`);
      }
      // React 19 sets custom element props as properties, not attributes
      const label = await page.locator("#increment").evaluate((button) => button.label);
      if (label !== "Clicked 2") fail(`the button label is "${label}" after two clicks, expected "Clicked 2"`);

      // VirtualScroller renders after hydration, with its rows; it builds them once it is
      // visible (IntersectionObserver), so scroll it into view first
      try {
        await page.locator("#rows").scrollIntoViewIfNeeded({ timeout: 10_000 });
        await page.waitForFunction(() => document.querySelector("#rows")?.textContent?.includes("Row 1"), null, { timeout: 10_000 });
      } catch {
        fail("the client-only VirtualScroller did not render its rows after hydration");
      }

      for (const error of errors) fail(`browser console: ${error.split("\n")[0]}`);
      // warnings of the server integration (`@anywhere-ui/vue/nuxt`)
      for (const line of output.join("").split("\n").filter((line) => line.includes("[anywhere-ui]"))) {
        fail(`server log: ${line.trim()}`);
      }
      await context.close();
      passed.push(name);
    } finally {
      stop(server);
    }
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`[ssr-apps] ${failures.length} problem(s):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log(
  `[ssr-apps] OK: ${passed.join(", ")}: server HTML with Declarative Shadow DOM, painted without JavaScript, hydrated without errors, state and events work`
);
