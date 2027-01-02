// Framework SSR smoke apps (`packages/ssr/*`), run after `npm run build`.
//
// Each app is built and started in production mode. The check then:
// 1. reads the raw HTML the server sends and expects the components in it as
//    Declarative Shadow DOM, with the children the page slots into them;
// 2. opens the page in Chromium with JavaScript disabled: the server markup
//    alone must already draw the components;
// 3. opens it with JavaScript: every component hydrates without console errors
//    (framework hydration mismatches are console errors), without rendering
//    its content twice or being replaced by a fresh client render, and a component wired to framework state reacts to
//    clicks and typing.
//
// `node scripts/test-ssr-apps.mjs next` (or `nuxt`, `angular`, `sveltekit`) runs a single app.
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
    "any-message",
    "any-badge",
    "any-checkbox",
    "any-progress-bar",
    "any-progress-spinner",
    "any-avatar",
    "any-avatar-group",
    "any-divider",
    "any-card",
    "any-panel",
    "any-fieldset",
    "any-toolbar",
    "any-splitter",
    "any-splitter-panel",
    "any-skeleton",
    "any-radio-group",
    "any-radio-button",
    "any-accordion",
    "any-accordion-panel",
    "any-tab-view",
    "any-date-picker",
    "any-input-text",
    "any-input-number",
    "any-input-textarea",
    "any-password",
    "any-input-mask",
    "any-input-otp",
    "any-rating",
    "any-dropdown",
    "any-data-table",
    "any-tree-table",
  ],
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
  sveltekit: {
    workspace: "@anywhere-ui/ssr-sveltekit",
    dir: "packages/ssr/sveltekit",
    // adapter-node reads PORT (and HOST) from the environment
    start: () => [join(repoRoot, "packages/ssr/sveltekit/build/index.js")],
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
/** The browsers the hydration runs in: a desktop and a phone (touch, 412px). */
const DEVICES = [
  ["desktop", {}],
  ["phone", { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }],
];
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
      // an InputText with a slotted child: the child follows the shadow root template
      if (!/<any-input-text[^>]*>\s*<template shadowrootmode="open"[\s\S]*?<\/template>(?:<!--[^>]*-->|\s)*<span[^>]*slot="start"[^>]*data-slotted/.test(html)) {
        fail("server HTML has no <any-input-text> with its slotted child after the shadow root");
      }
      // object and array props reach the server render as JSON attributes (#339): the
      // Dropdown shows the label of its value from its options, the DataTable its rows
      // (from its shadow root, not its attributes, which hold the JSON; the shadow root holds
      // other components' templates, so read up to the closing tag)
      const shadowOf = (tag) => {
        const host = html.search(new RegExp(`<${tag}[\\s>]`));
        const start = host < 0 ? -1 : html.indexOf('<template shadowrootmode="open"', host);
        return start < 0 ? "" : html.slice(start, html.indexOf(`</${tag}>`, start));
      };
      if (!shadowOf("any-dropdown").includes("Rome")) fail("server HTML has no Dropdown label from its options (an array prop did not reach the server render)");
      // its floating label is out of the way of that value, next to the icon in its box (#431)
      if (!/any-field-float-on[^"]*any-field-has-start[^"]*any-field-filled/.test(shadowOf("any-dropdown"))) {
        fail("server HTML has no Dropdown with a floated label and the icon of its fieldStart slot");
      }
      // a boolean prop that is false stays off on the server (show-time="false" would be true)
      if (/class="any-date-picker-time[ "]/.test(shadowOf("any-date-picker"))) {
        fail("server HTML has the DatePicker's time lists although showTime is off");
      }
      const table = shadowOf("any-data-table");
      if (!table.includes("City") || !table.includes("Arlington")) {
        fail("server HTML has no DataTable columns and rows (an array prop did not reach the server render)");
      }
      if (!shadowOf("any-tree-table").includes("app.ts")) {
        fail("server HTML has no TreeTable child row (its value and expandedKeys did not reach the server render)");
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

      // 3. hydration and interaction, on a desktop and on a phone: `deviceMode` defaults to
      // "auto" (#385), so the server renders the desktop presentation and a phone switches
      // the components to the mobile one while they hydrate
      for (const [device, contextOptions] of DEVICES) {
        const fail = (message) => failures.push(`${name} (${device}): ${message}`);
        const context = await browser.newContext(contextOptions);
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
        // A framework that fails to hydrate may silently throw the server markup away and
        // render the page again (Svelte does in production): record every component the
        // page removes while it starts.
        await page.addInitScript(() => {
          window.__removedComponents = [];
          new MutationObserver((records) => {
            for (const record of records) {
              // the client-only VirtualScroller replaces its own rows (on a phone they hold
              // ripples): that is no server markup
              if (record.target.closest?.("any-virtual-scroller")) continue;
              for (const node of record.removedNodes) {
                if (node.nodeType !== 1) continue;
                const removed = [node, ...node.querySelectorAll("*")].filter((el) => el.localName.startsWith("any-"));
                // where it was removed from, so a failure says which part of the page re-rendered
                const target = record.target;
                const host = target.getRootNode?.()?.host;
                const from = `${target.localName ?? target.nodeName}${host ? ` in <${host.localName}>` : ""}`;
                window.__removedComponents.push(...removed.map((el) => `${el.localName}> (from ${from}`));
              }
            }
          }).observe(document, { childList: true, subtree: true });
        });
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
        const removed = await page.evaluate(() => [...new Set(window.__removedComponents)]);
        if (removed.length) fail(`hydration replaced the server-rendered ${removed.map((tag) => `<${tag}>`).join(", ")}`);
        // the slotted child is still the framework's light DOM child, shown in its slot
        const slotted = await page.evaluate(() => {
          const child = document.querySelectorAll("[data-slotted]");
          return {
            count: child.length,
            parent: child[0]?.parentElement?.localName,
            slot: child[0]?.assignedSlot?.name,
            shown: (child[0]?.getBoundingClientRect().width ?? 0) > 0,
          };
        });
        if (slotted.count !== 1 || slotted.parent !== "any-input-text" || slotted.slot !== "start" || !slotted.shown) {
          fail(`the slotted InputText child after hydration: ${JSON.stringify(slotted)}`);
        }

        // the data the server rendered stays after hydration (#339): React sets the props only
        // after the components started, so the Dropdown takes its options after its value
        await page
          .waitForFunction(
            () =>
              document.querySelector("any-dropdown")?.shadowRoot?.querySelector(".any-dropdown-label")?.textContent?.trim() === "Rome" &&
              !!document.querySelector("any-data-table")?.shadowRoot?.textContent?.includes("Arlington") &&
              !!document.querySelector("any-tree-table")?.shadowRoot?.textContent?.includes("app.ts"),
            null,
            { timeout: 5_000 }
          )
          .catch(() => fail("after hydration the Dropdown does not show \"Rome\" or the DataTable or TreeTable lost its rows"));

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
        const expected = device === "phone" ? "mobile" : "desktop";
        // the server markup already carries `hydrated`: wait for the client's mode to arrive
        await page
          .waitForFunction(
            (mode) =>
              [document.documentElement, ...document.querySelectorAll("main *")]
                .filter((el) => el === document.documentElement || (el.tagName.startsWith("ANY-") && el.hasAttribute("data-any-device-mode")))
                .every((el) => el.getAttribute("data-any-device-mode") === mode),
            expected,
            { timeout: 5_000 }
          )
          .catch(() => undefined);
        const resolved = await page.evaluate(() => [
          ["html", document.documentElement.getAttribute("data-any-device-mode")],
          ...[...document.querySelectorAll("main *")]
            .filter((el) => el.tagName.startsWith("ANY-") && el.hasAttribute("data-any-device-mode"))
            .map((el) => [el.localName, el.getAttribute("data-any-device-mode")]),
        ]);
        const wrong = resolved.filter(([, mode]) => mode !== expected).map(([tag, mode]) => `<${tag}> ${mode}`);
        if (resolved.length < 2 || wrong.length) {
          fail(`expected every component on "${expected}", got ${wrong.length ? wrong.join(", ") : "no component"}`);
        }
        await context.close();
      }
      // warnings of the server integration (`@anywhere-ui/vue/nuxt`), and Node parsing a core
      // ES module as CommonJS first (`scripts/mark-esm.mjs` marks the ES module folders)
      for (const line of output.join("").split("\n").filter((line) => line.includes("[anywhere-ui]") || line.includes("MODULE_TYPELESS_PACKAGE_JSON"))) {
        fail(`server log: ${line.trim()}`);
      }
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
  `[ssr-apps] OK: ${passed.join(", ")}: server HTML with Declarative Shadow DOM, painted without JavaScript, hydrated without errors on a desktop and a phone (deviceMode auto), state and events work`
);
