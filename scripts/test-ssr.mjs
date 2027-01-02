// Server-side rendering check for @anywhere-ui/core (run after `npm run build.core`).
//
// 1. Server: every public `any-*` component is rendered by the hydrate module
//    (`@anywhere-ui/core/hydrate`, `renderToString`) in several states. The render
//    must report no error, and a shadow component must come out as Declarative
//    Shadow DOM (`<template shadowrootmode>`), so the page has its markup and
//    styles before any JavaScript runs.
// 2. Node imports: every `dist/components` module must load in plain Node (no
//    `window`, no `document`), because React server components and other SSR
//    frameworks import the element classes on the server. The package entries
//    (`@anywhere-ui/core`, `/loader`, `/dist/components`, `/hydrate`) are imported
//    too, and Node must not print `MODULE_TYPELESS_PACKAGE_JSON` (an ES module file
//    outside a folder marked `"type": "module"`, see `scripts/mark-esm.mjs`).
// 3. Client: the server HTML is opened in Chromium with the regular `dist` build.
//    Every component must hydrate (`.hydrated`) without console errors and
//    without rendering its content twice next to the server markup.
//    Object and array props read JSON from their attribute (#339): every one has a sample
//    that each render carries, the server render must read it into the prop and draw the
//    data, and the client must read the same value while it hydrates.
// 4. Custom elements: every `dist/components` element (the build the Angular,
//    React and Vue wrappers use) is defined and created with
//    `document.createElement`. A constructor that sets an attribute makes the
//    browser report an error and hand back a plain, never upgraded element. In
//    that build the component instance is the host element, so a field named
//    after an element member (`id`, `title`, `hidden`, ...) does that.
import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { jsonProps } from "./ssr-json-props.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const core = join(here, "../packages/core");
const hydratePath = join(core, "hydrate/index.mjs");

if (!existsSync(hydratePath) || !existsSync(join(core, "dist/anywhere-ui/anywhere-ui.esm.js"))) {
  console.error("[ssr] Build @anywhere-ui/core first (npm run build.core): hydrate/ or dist/ is missing.");
  process.exit(1);
}

const { renderToString } = await import(pathToFileURL(hydratePath).href);
const docs = JSON.parse(readFileSync(join(core, "src/doc/docs.json"), "utf8"));
const components = docs.components.filter((component) => component.tag.startsWith("any-"));

// Attributes that give a component real content or put it in a state with its
// own render path (open overlays, inline calendar, mobile presentation).
const CONTENT = {
  "any-accordion": '<any-accordion-panel header="Details">Body</any-accordion-panel>',
  "any-radio-group": '<any-radio-button value="a" label="A"></any-radio-button><any-radio-button value="b" label="B"></any-radio-button>',
  "any-tab-view": '<any-tab-panel header="One">First</any-tab-panel><any-tab-panel header="Two">Second</any-tab-panel>',
  "any-badge-overlay": '<any-button label="Inbox"></any-button>',
  "any-avatar": '<any-badge slot="badge" value="4"></any-badge>',
  "any-divider": "<span>Or continue with</span>",
  "any-panel": '<any-button slot="icons" label="Export"></any-button><p>Orders grew by 12%.</p><span slot="footer">Updated today</span>',
  "any-fieldset": '<any-input-text label="City"></any-input-text>',
  "any-toolbar": '<any-button slot="start" label="New"></any-button><span slot="center">Report</span><any-button slot="end" label="Share"></any-button>',
  "any-splitter": '<any-splitter-panel size="30" min-size="20"><p>Files</p></any-splitter-panel><any-splitter-panel><p>Preview</p></any-splitter-panel>',
  "any-card": '<h3 slot="title">Delivery</h3><p>Your order left the warehouse.</p><any-button slot="footer" label="Track parcel"></any-button>',
  // an icon inside the box of a field (#431)
  "any-password": '<span slot="fieldStart">*</span>',
  "any-dropdown": '<span slot="fieldEnd">*</span>',
  "any-avatar-group":
    '<any-avatar label="AL" shape="circle"></any-avatar><any-avatar label="GH" shape="circle"></any-avatar><any-avatar label="AT" shape="circle"></any-avatar>',
  "any-dialog": "<p>Dialog body</p>",
  "any-drawer": "<p>Drawer body</p>",
  "any-popover": "<p>Popover body</p>",
  "any-overlay": "<p>Overlay body</p>",
};
const ATTRS = {
  "any-button": 'label="Save" icon="fa-solid:check"',
  "any-input-text": 'label="Name" value="Ada" helper-text="Required"',
  "any-input-number": 'label="Amount" value="5"',
  "any-input-textarea": 'label="Notes" value="Hello"',
  "any-checkbox": 'label="Accept" checked',
  "any-radio-button": 'label="Option" value="a"',
  "any-input-switch": "checked",
  "any-badge": 'value="3"',
  "any-tag": 'value="New"',
  "any-message": 'severity="warning" text="Rendered on the server" closable',
  "any-chip": 'label="Chip" removable',
  "any-slider": 'value="40"',
  "any-progress-bar": 'value="60"',
  "any-progress-spinner": 'aria-label="Loading on the server" stroke-width="5"',
  "any-avatar": 'label="AL" aria-label="Ada Lovelace" size="large" shape="circle"',
  "any-avatar-group": 'max="2" aria-label="Team"',
  "any-divider": 'align="center" type="dashed"',
  "any-card": 'subtitle="Arrives Friday"',
  "any-panel": 'header="Monthly report" toggleable',
  "any-fieldset": 'legend="Shipping address" toggleable collapsed',
  "any-toolbar": 'aria-label="Files" overflow="scroll"',
  "any-splitter": 'layout="vertical" gutter-size="8"',
  "any-dropdown": 'placeholder="Pick a city" label="City" float-label="on"',
  "any-multiselect": 'placeholder="Pick cities"',
  "any-autocomplete": 'placeholder="Search"',
  "any-password": 'toggle-mask feedback label="Password" float-label="in"',
  "any-input-mask": 'mask="(999) 999-9999" value="5551234567" name="phone"',
  "any-input-otp": 'length="6" integer-only value="2468" name="code"',
  "any-rating": 'value="3" name="score"',
  "any-date-picker": 'placeholder="Date" label="Departure"',
  "any-paginator": 'total-records="120" rows="10"',
  "any-skeleton": 'width="10rem" height="1rem"',
  "any-tooltip": 'content="Hint"',
  "any-dialog": 'header="Title"',
  "any-drawer": 'header="Title"',
  "any-confirm-dialog": 'header="Confirm" message="Are you sure?"',
};
const STATES = {
  "any-dialog": ["visible"],
  "any-drawer": ["visible"],
  "any-confirm-dialog": ["visible"],
  "any-dropdown": ["visible"],
  "any-multiselect": ["visible"],
  "any-date-picker": ["inline", "visible"],
  "any-overlay": ["visible"],
};

// A sample for every object and array prop that reads JSON from its attribute (#339,
// `scripts/ssr-json-props.mjs`): each render of the component carries it. `attrs` adds plain
// attributes, `shows` is text the server render must draw from the data (in the shadow root,
// not in the attributes) and `hides` text it must not (a hidden column).
const CITIES = [
  { label: "New York", value: "NY" },
  { label: "Rome", value: "RM" },
];
const JSON_SAMPLES = {
  "any-autocomplete": { props: { options: CITIES } },
  "any-breadcrumb": { props: { items: [{ label: "Home" }, { label: "Components" }] }, shows: ["Components"] },
  "any-contextmenu": { props: { items: [{ label: "Copy" }, { label: "Paste" }] } },
  "any-data-table": {
    props: {
      columns: [
        { field: "name", header: "Name" },
        { field: "city", header: "City" },
      ],
      value: [
        { id: 1, name: "Ada", city: "London" },
        { id: 2, name: "Grace", city: "Arlington" },
      ],
      selection: [],
      expandedRows: [],
      expandedRowGroups: [],
      filters: {},
      multiSortMeta: [],
      hiddenColumns: ["city"],
      columnOrder: ["name", "city"],
    },
    shows: ["Name", "Ada", "Grace"],
    hides: ["Arlington"],
  },
  "any-dropdown": { props: { options: CITIES }, attrs: 'value="RM"', shows: ["Rome"] },
  "any-listbox": { props: { options: CITIES }, shows: ["New York", "Rome"] },
  "any-menu": { props: { items: [{ label: "Profile" }, { label: "Sign out" }] }, shows: ["Sign out"] },
  "any-menubar": { props: { items: [{ label: "File" }, { label: "Edit" }] }, shows: ["Edit"] },
  "any-multiselect": { props: { options: CITIES } },
  "any-paginator": { props: { rowsPerPageOptions: [5, 15] } },
  "any-select-button": {
    props: {
      options: [
        { label: "Day", value: "d" },
        { label: "Week", value: "w" },
      ],
    },
    shows: ["Day", "Week"],
  },
  "any-tree": {
    props: {
      nodes: [{ key: "fruit", label: "Fruit", children: [{ key: "apple", label: "Apple" }] }],
      expandedKeys: ["fruit"],
      selectedKeys: ["apple"],
    },
    attrs: 'selection-mode="single"',
    shows: ["Fruit", "Apple"],
  },
  "any-tree-table": {
    props: {
      columns: [
        { field: "name", header: "Name" },
        { field: "size", header: "Size" },
      ],
      value: [
        { key: "src", data: { name: "src", size: "3 KB" }, children: [{ key: "app", data: { name: "app.ts", size: "1 KB" } }] },
        { key: "docs", data: { name: "docs", size: "2 KB" }, children: [{ key: "guide", data: { name: "guide.md", size: "2 KB" } }] },
      ],
      expandedKeys: ["src"],
      selectedKeys: ["app"],
      filters: {},
    },
    attrs: 'selection-mode="single"',
    shows: ["Name", "src", "app.ts", "docs"],
    hides: ["guide.md"],
  },
};
const JSON_PROPS = jsonProps(components);
const attributeOf = (tag, prop) =>
  components.find((component) => component.tag === tag).props.find((p) => p.name === prop).attr;
const jsonAttribute = (value) => `'${JSON.stringify(value).replace(/&/g, "&amp;").replace(/'/g, "&#39;")}'`;
const sampleAttrs = (tag) => {
  const sample = JSON_SAMPLES[tag];
  if (!sample) return "";
  const json = Object.entries(sample.props)
    .filter(([prop]) => JSON_PROPS[tag]?.includes(prop))
    .map(([prop, value]) => `${attributeOf(tag, prop)}=${jsonAttribute(value)}`);
  return [sample.attrs ?? "", ...json].join(" ");
};

const markup = (tag, extra = "") =>
  `<${tag} ${ATTRS[tag] ?? ""} ${sampleAttrs(tag)} ${extra}>${CONTENT[tag] ?? ""}</${tag}>`;

const failures = [];
const fail = (message) => failures.push(message);
let renders = 0;

// ------------------------------------------------------------------ server

const serverRender = async (html, label, options = {}) => {
  renders++;
  let result;
  try {
    result = await renderToString(html, {
      serializeShadowRoot: "declarative-shadow-dom",
      fullDocument: false,
      prettyHtml: false,
      timeout: 10_000,
      ...options,
    });
  } catch (error) {
    fail(`${label}: renderToString threw ${error.message}`);
    return "";
  }
  for (const diagnostic of result.diagnostics ?? []) {
    if (diagnostic.level === "error") {
      fail(`${label}: ${(diagnostic.messageText ?? "").split("\n")[0]}`);
    }
  }
  return result.html ?? "";
};

const shadowTags = new Set(
  components
    .filter((component) => component.encapsulation === "shadow")
    .map((component) => component.tag)
);

for (const { tag } of components) {
  const variants = [
    ["default", ""],
    ["disabled", "disabled"],
    ["mobile", 'device-mode="mobile"'],
    ...(STATES[tag] ?? []).map((state) => [state, state]),
  ];
  for (const [state, extra] of variants) {
    const label = `${tag} (${state})`;
    const html = await serverRender(markup(tag, extra), label);
    if (!html.includes(`<${tag}`)) fail(`${label}: the host element is missing from the output`);
    // A child the component renders no slot for is marked `hidden` by the
    // server renderer and keeps that attribute after hydration.
    const unassigned = html.match(/<any-[a-z-]+(?=[^>]*\shidden="")/g);
    if (unassigned) fail(`${label}: ${unassigned.join(", ")} rendered hidden (no slot for it)`);
    if (shadowTags.has(tag) && !new RegExp(`<${tag}[^>]*>\\s*<template shadowrootmode="open"`).test(html)) {
      fail(`${label}: no Declarative Shadow DOM for a shadow component`);
    }
  }
}

// The JSON props: a sample for each, read into the prop and drawn by the server render.
for (const tag of Object.keys(JSON_SAMPLES)) {
  if (!JSON_PROPS[tag]) fail(`${tag}: JSON_SAMPLES has a sample, but the component reads no JSON attribute`);
}
for (const [tag, names] of Object.entries(JSON_PROPS)) {
  const sample = JSON_SAMPLES[tag];
  const missing = names.filter((name) => !(name in (sample?.props ?? {})));
  if (missing.length) {
    fail(`${tag}: no sample for the JSON prop(s) ${missing.join(", ")} (JSON_SAMPLES in scripts/test-ssr.mjs)`);
    continue;
  }
  const read = {};
  const html = await serverRender(markup(tag), `${tag} (JSON props)`, {
    afterHydrate: (document) => {
      const element = document.querySelector(tag);
      for (const name of names) read[name] = JSON.stringify(element?.[name]);
    },
  });
  for (const name of names) {
    if (read[name] !== JSON.stringify(sample.props[name])) {
      fail(`${tag}: the server render read ${name} as ${read[name]} from its JSON attribute`);
    }
  }
  const shadow = html.slice(Math.max(0, html.indexOf("<template")));
  for (const text of sample.shows ?? []) {
    if (!shadow.includes(text)) fail(`${tag}: the server render does not show "${text}" from its JSON props`);
  }
  for (const text of sample.hides ?? []) {
    if (shadow.includes(text)) fail(`${tag}: the server render shows "${text}", which its JSON props hide`);
  }
}

// ------------------------------------------------------------------ node imports

// A fresh Node process without any DOM globals imports each module on its own,
// so a library that touches `document` at module evaluation is named exactly.
const elementModules = readdirSync(join(core, "dist/components")).filter((file) => /^any-.*\.js$/.test(file));
const PACKAGE_ENTRIES = ["@anywhere-ui/core", "@anywhere-ui/core/loader", "@anywhere-ui/core/dist/components", "@anywhere-ui/core/hydrate"];
const importCheck = `
const dir = process.argv[1];
const failed = [];
for (const file of process.argv.slice(2)) {
  try { await import(file.startsWith("@") ? file : new URL(file, dir).href); }
  catch (error) { failed.push(file + ": " + String(error.message).split("\\n")[0]); }
}
process.stdout.write(JSON.stringify(failed));
`;
const importRun = spawnSync(
  process.execPath,
  ["--input-type=module", "-e", importCheck, pathToFileURL(join(core, "dist/components/")).href, ...PACKAGE_ENTRIES, "index.js", ...elementModules],
  // the package resolves its own name (self-reference through the `exports` map)
  { cwd: core, encoding: "utf8" }
);
if (importRun.status !== 0) fail(`node imports exited with ${importRun.status}: ${importRun.stderr}`);
for (const failure of JSON.parse(importRun.stdout || "[]")) fail(`node import of ${failure.startsWith("@") ? "" : "dist/components/"}${failure}`);
for (const line of importRun.stderr.split("\n").filter((line) => line.includes("MODULE_TYPELESS_PACKAGE_JSON"))) {
  fail(`node import warning: ${line.trim()}`);
}

// ------------------------------------------------------------------ client

const page = [];
for (const { tag } of components) {
  // Modal hosts render into a portal on the client; keep them closed here.
  page.push(`<section data-ssr="${tag}">${markup(tag)}</section>`);
}
const ssrBody = await serverRender(page.join("\n"), "all components on one page");
const document = `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="/dist/anywhere-ui/anywhere-ui.css">
<script type="module" src="/dist/anywhere-ui/anywhere-ui.esm.js"></script>
</head><body>${ssrBody}
</body></html>`;

const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer((request, response) => {
  const url = decodeURIComponent(request.url.split("?")[0]);
  if (url === "/") {
    response.writeHead(200, { "content-type": "text/html" });
    return response.end(document);
  }
  if (url === "/elements") {
    response.writeHead(200, { "content-type": "text/html" });
    return response.end("<!doctype html><html><head><meta charset=\"utf-8\"></head><body></body></html>");
  }
  const file = join(core, url);
  if (!file.startsWith(core) || !existsSync(file) || statSync(file).isDirectory()) {
    response.writeHead(404);
    return response.end();
  }
  response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;

// The server writes the `hydrated` class into its markup, so the class alone does not say
// that the client ran: wait for every component's componentOnReady() instead.
const clientReady = (page) =>
  page.waitForFunction(
    () =>
      typeof window.AnywhereUI?.setDeviceMode === "function" &&
      Promise.all([...document.querySelectorAll("[data-ssr] > *")].map((el) => el.componentOnReady?.() ?? false)).then(
        (ready) => ready.every(Boolean)
      ),
    null,
    { timeout: 20_000 }
  );

const browser = await chromium.launch();
try {
  const tab = await browser.newPage();
  const errors = [];
  tab.on("pageerror", (error) => errors.push(error.message));
  tab.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await tab.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await clientReady(tab).catch(() => fail("client: not every component was ready within 20s"));
  // A framework (React, Vue, Angular, Svelte) owns a component's light DOM and
  // compares it while hydrating, so a shadow component must keep exactly the
  // children the page author wrote: none added on the server or the client.
  const sources = Object.fromEntries(
    components.filter(({ tag }) => shadowTags.has(tag)).map(({ tag }) => [tag, markup(tag)])
  );
  const report = await tab.evaluate((sources) =>
    [...document.querySelectorAll("[data-ssr]")].map((section) => {
      const host = section.firstElementChild;
      const root = host?.shadowRoot;
      // A component that re-rendered next to its server markup has two copies
      // of its first rendered element in the shadow root.
      const first = root?.querySelector(":scope > :not(style)");
      const duplicates = first?.className
        ? root.querySelectorAll(`:scope > ${first.tagName.toLowerCase()}[class="${first.getAttribute("class")}"]`).length
        : 1;
      let added = 0;
      if (sources[section.dataset.ssr]) {
        const source = document.createElement("template");
        source.innerHTML = sources[section.dataset.ssr];
        added = (host?.children.length ?? 0) - source.content.firstElementChild.children.length;
      }
      return { tag: section.dataset.ssr, hydrated: !!host?.classList.contains("hydrated"), duplicates, added };
    }),
    sources
  );
  for (const { tag, hydrated, duplicates, added } of report) {
    if (added > 0) fail(`client: ${tag} added ${added} element(s) to its light DOM (owned by the page or framework)`);
    if (!hydrated) fail(`client: ${tag} did not hydrate`);
    if (duplicates > 1) fail(`client: ${tag} rendered its content ${duplicates} times`);
  }
  for (const error of errors) fail(`client console: ${error.split("\n")[0]}`);
  // the client reads the same JSON while it hydrates
  const misread = await tab.evaluate(
    ({ samples, json }) =>
      Object.entries(json).flatMap(([tag, names]) => {
        const element = document.querySelector(`[data-ssr="${tag}"] > ${tag}`);
        return names
          .filter((name) => JSON.stringify(element?.[name]) !== JSON.stringify(samples[tag].props[name]))
          .map((name) => `${tag}.${name} = ${JSON.stringify(element?.[name])}`);
      }),
    { samples: JSON_SAMPLES, json: JSON_PROPS }
  );
  for (const prop of misread) fail(`client: ${prop} after hydration, not its JSON attribute's value`);

  // A phone: `deviceMode` defaults to "auto" (#385), which the server resolves to desktop;
  // every component must switch to the mobile presentation while it hydrates.
  const phone = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
  const phoneTab = await phone.newPage();
  await phoneTab.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await clientReady(phoneTab).catch(() => fail("phone: not every component was ready within 20s"));
  const staleHosts = () =>
    [...document.querySelectorAll("[data-ssr] > *")].filter(
      (el) => el.hasAttribute("data-any-device-mode") && el.getAttribute("data-any-device-mode") !== "mobile"
    ).length === 0;
  // the resolved mode reaches every host right after it is ready; allow it a moment
  await phoneTab.waitForFunction(staleHosts, null, { timeout: 5_000 }).catch(() => undefined);
  const stale = await phoneTab.evaluate(() =>
    [...document.querySelectorAll("[data-ssr] > *")]
      .filter((el) => el.hasAttribute("data-any-device-mode") && el.getAttribute("data-any-device-mode") !== "mobile")
      .map((el) => el.localName)
  );
  for (const tag of stale) fail(`phone: <${tag}> kept the server's desktop mode after hydration`);
  await phone.close();

  const elements = await browser.newPage();
  await elements.goto(`http://127.0.0.1:${port}/elements`, { waitUntil: "load" });
  const created = await elements.evaluate(async (files) => {
    const problems = [];
    // a failing constructor is reported to the window, not thrown to the caller
    let reported = [];
    window.addEventListener("error", (event) => reported.push(String(event.error?.message ?? event.message)));
    for (const file of files) {
      const tag = file.replace(/\.js$/, "");
      try {
        const module = await import(`/dist/components/${file}`);
        module.defineCustomElement?.();
        const definition = customElements.get(tag);
        reported = [];
        const element = document.createElement(tag);
        for (const message of reported) problems.push(`${tag}: ${message.split("\n")[0]}`);
        if (!definition || !(element instanceof definition)) problems.push(`${tag} was not upgraded`);
        else if (element.attributes.length) {
          problems.push(`${tag} was created with attributes: ${[...element.attributes].map((a) => a.name).join(", ")}`);
        }
      } catch (error) {
        problems.push(`${tag}: ${String(error?.message ?? error).split("\n")[0]}`);
      }
    }
    return problems;
  }, elementModules);
  for (const problem of created) fail(`dist/components createElement: ${problem}`);
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`[ssr] ${failures.length} problem(s):`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}
console.log(
  `[ssr] OK: ${components.length} components, ${renders} server renders (Declarative Shadow DOM), ${elementModules.length + 1} dist/components modules import in Node, client hydration without duplicates or errors (on a phone: the mobile presentation), ${elementModules.length} dist/components elements created with createElement`
);
