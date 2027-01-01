import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const packages = [
  ["core", "packages/core"],
  ["react", "packages/react"],
  ["vue", "packages/vue"],
  ["svelte", "packages/svelte"],
  ["angular", "packages/angular/projects/anywhere-ui"],
  ["migrate", "packages/migrate"],
];
const problems = [];
const required = {
  core: ["showAnimation", "hideAnimation", "setupConfig", "visibleChange", "fadeScaleIn"],
  react: ["unstyled", "onVisibleChange", "showAnimation"],
  vue: ["unstyled", "visibleChange", "showAnimation"],
  angular: ["unstyled", "visibleChange", "Angular 22"],
  svelte: ["showAnimation", "bind:visible"],
  migrate: ["npx @anywhere-ui/migrate", "--dry-run", "ng update @anywhere-ui/angular"],
};

for (const [name, dir] of packages) {
  const pkgPath = `${dir}/package.json`;
  const readmePath = `${dir}/README.md`;
  if (!existsSync(pkgPath)) {
    problems.push(`${name}: missing package.json`);
    continue;
  }
  if (!existsSync(readmePath)) {
    problems.push(`${name}: missing README.md`);
    continue;
  }
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const readme = readFileSync(readmePath, "utf8");
  if (!pkg.homepage) problems.push(`${name}: missing homepage`);
  if (!pkg.repository?.url) problems.push(`${name}: missing repository.url`);
  if (!pkg.name?.startsWith("@anywhere-ui/")) problems.push(`${name}: unexpected package name`);
  if (!/^(\s*)<h1|^#/i.test(readme)) problems.push(`${name}: README has no title`);
  if ((readme.match(/^```/gm) || []).length % 2 !== 0) {
    problems.push(`${name}: README has unbalanced code fences`);
  }
  for (const stale of ["AnywhereUIVueVue", "rootComponent", "WEB Components"]) {
    if (readme.includes(stale)) problems.push(`${name}: README contains stale text "${stale}"`);
  }
  for (const term of required[name] ?? []) {
    if (!readme.includes(term)) problems.push(`${name}: README must document "${term}"`);
  }
}

const rootReadme = readFileSync("README.md", "utf8");
for (const term of ["Svelte", "51 components", "any-overlay", "AutoComplete", "DatePicker", "DataTable", "Pass Through"]) {
  if (!rootReadme.includes(term)) problems.push(`root README must mention "${term}"`);
}
for (const asset of ["assets/readme/showcase-light.png", "assets/readme/showcase-dark.png", "assets/readme/docs-dark.png"]) {
  if (!rootReadme.includes(asset)) problems.push(`root README is missing screenshot reference ${asset}`);
  if (!existsSync(asset)) problems.push(`root README screenshot does not exist: ${asset}`);
}

const exampleReadme = readFileSync("packages/examples/README.md", "utf8");
if (!exampleReadme.includes("51 components")) problems.push("examples: README component count is stale");
if (exampleReadme.includes("50 components") || exampleReadme.includes("49 components") || exampleReadme.includes("48 components") || exampleReadme.includes("47 components") || exampleReadme.includes("46 components") || exampleReadme.includes("45 components") || exampleReadme.includes("44 components") || exampleReadme.includes("43 components") || exampleReadme.includes("42 components") || exampleReadme.includes("41 components") || exampleReadme.includes("40 components") || exampleReadme.includes("39 components") || exampleReadme.includes("38 components") || exampleReadme.includes("35 components") || exampleReadme.includes("34 components") || exampleReadme.includes("32 components") || exampleReadme.includes("31 components") || exampleReadme.includes("27 components") || exampleReadme.includes("14 components")) problems.push("examples: README still has an old component count");

const core = JSON.parse(readFileSync("packages/core/package.json", "utf8"));
if (core.homepage !== "https://adaleks.github.io/anywhere-ui-showcase-production") {
  problems.push("core: homepage must point at the production showcase");
}

// Only the public `any-*` components may reach the published packages; the
// showcase demos are excluded by `stencil.config.ts` (see #286).
const publicTag = (tag) => tag.startsWith("any-");
const bindingTags = [
  ["react", "packages/react/src/components.ts", /tagName: '([a-z0-9-]+)'/g],
  ["vue", "packages/vue/src/proxies.ts", /defineContainer<[^>]*>\('([a-z0-9-]+)'/g],
  ["angular", "packages/angular/projects/anywhere-ui/src/lib/directives/proxies.ts", /selector: '([a-z0-9-]+)'/g],
];
for (const [name, file, pattern] of bindingTags) {
  const tags = [...readFileSync(file, "utf8").matchAll(pattern)].map((match) => match[1]);
  if (!tags.length) problems.push(`${name}: no component found in ${file}`);
  const leaked = tags.filter((tag) => !publicTag(tag));
  if (leaked.length) {
    problems.push(`${name}: ${leaked.length} non-public component(s) in ${file} (${leaked.slice(0, 5).join(", ")}…); run npm run build.core`);
  }
}
// React SSR (`@anywhere-ui/react/next`): `next.ts` must offer every wrapper (the
// generated server wrappers plus the client wrappers of components left out of
// server rendering), and `next-client.ts` must cover every scoped component,
// whose light DOM React would otherwise compare while hydrating.
const read = (file) => (existsSync(file) ? readFileSync(file, "utf8") : "");
const exported = (source) => [...source.matchAll(/^export const (Any\w+)/gm)].map((match) => match[1]);
const reactClient = exported(read("packages/react/src/components.ts"));
const reactServer = new Set(exported(read("packages/react/src/components.server.ts")));
if (!reactServer.size) problems.push("react: components.server.ts is missing or empty; run npm run build.core");
const nextEntry = read("packages/react/src/next.ts");
if (!nextEntry.includes('export * from "./components.server";')) problems.push("react: next.ts must re-export ./components.server");
const nextClientOnly = new Set(
  (/export \{([^}]*)\} from "\.\/next-client";/.exec(nextEntry)?.[1] ?? "").split(",").map((name) => name.trim()).filter(Boolean)
);
const nextMissing = reactClient.filter((name) => !reactServer.has(name) && !nextClientOnly.has(name));
if (nextMissing.length) problems.push(`react: next.ts must re-export the client-only wrapper(s) ${nextMissing.join(", ")} from ./next-client`);
const nextExtra = [...nextClientOnly].filter((name) => reactServer.has(name) || !reactClient.includes(name));
if (nextExtra.length) problems.push(`react: next.ts re-exports ${nextExtra.join(", ")}, which components.server.ts already exports or which does not exist`);
const pascal = (tag) => tag.replace(/(^|-)([a-z])/g, (_, __, letter) => letter.toUpperCase());
const scopedComponents = readdirSync("packages/core/src/components", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => read(`packages/core/src/components/${entry.name}/${entry.name}.tsx`))
  .map((source) => /@Component\(\s*\{[^}]*?\}\s*\)/s.exec(source)?.[0] ?? "")
  .filter((decorator) => /\bscoped:\s*true/.test(decorator))
  .map((decorator) => /\btag:\s*"(any-[a-z0-9-]+)"/.exec(decorator)?.[1])
  .filter(Boolean)
  .map(pascal);
const nextClient = new Set(exported(read("packages/react/src/next-client.ts")));
const uncovered = scopedComponents.filter((name) => !nextClient.has(name));
if (uncovered.length) problems.push(`react: next-client.ts must wrap the scoped component(s) ${uncovered.join(", ")}`);

const directives = readFileSync("packages/angular/projects/anywhere-ui/src/lib/directives/index.ts", "utf8");
const leakedDirectives = [...directives.matchAll(/d\.(\w+)/g)].map((match) => match[1]).filter((name) => !name.startsWith("Any"));
if (leakedDirectives.length) {
  problems.push(`angular: DIRECTIVES lists non-public components (${leakedDirectives.slice(0, 5).join(", ")}…)`);
}
// The built core package (only checked after a production build; the dev server
// writes `dist/components` with every component, the collection only in production).
const manifestPath = "packages/core/dist/collection/collection-manifest.json";
let packSummary = "";
if (existsSync(manifestPath)) {
  const entries = JSON.parse(readFileSync(manifestPath, "utf8")).entries ?? [];
  const leaked = entries.filter((entry) => entry.includes("app-showcase"));
  if (leaked.length) problems.push(`core: dist/collection contains ${leaked.length} showcase component(s)`);

  // The server-side rendering module (`@anywhere-ui/core/hydrate`) is published
  // and, like the bindings, holds only the public components.
  const hydratePath = "packages/core/hydrate/index.mjs";
  if (!existsSync(hydratePath)) {
    problems.push("core: hydrate/index.mjs is missing; the production build writes it (dist-hydrate-script)");
  } else {
    const hydrate = readFileSync(hydratePath, "utf8");
    const showcase = [...new Set(hydrate.match(/["'](app-[a-z-]+|[a-z-]+-demo)["']/g) ?? [])];
    if (showcase.length) problems.push(`core: hydrate contains showcase component(s) ${showcase.slice(0, 5).join(", ")}`);
  }
  if (!(core.files ?? []).includes("hydrate/")) problems.push('core: package.json "files" must include "hydrate/"');

  // The CSS framework integrations: Tailwind CSS (#389; the v4 stylesheets and
  // the v3 plugin, whose part variants follow the components' CSS parts,
  // scripts/tailwind-parts.mjs, run by the build), Bootstrap and Bulma (#390) are
  // published and reachable through `exports`.
  for (const folder of ["css/", "tailwind/"]) {
    if (!(core.files ?? []).includes(folder)) problems.push(`core: package.json "files" must include "${folder}"`);
  }
  for (const entry of ["./css/tailwind.css", "./css/tailwind-utilities.css", "./tailwind", "./css/bootstrap.css", "./css/bulma.css"]) {
    if (!core.exports?.[entry]) problems.push(`core: package.json "exports" has no "${entry}" (CSS framework integration)`);
  }
  try {
    execFileSync(process.execPath, ["scripts/tailwind-parts.mjs", "--check"], { cwd: "packages/core", stdio: ["ignore", "pipe", "pipe"] });
  } catch (error) {
    problems.push(`core: ${String(error.stderr || error.message).trim()}`);
  }

  // Size budget of the published core package (`npm pack --dry-run`). Measured after
  // #286/#287/#294 at 1.20 MB tarball, 7.58 MB unpacked and 589 files, plus ~15% headroom.
  // #309 adds the server-side rendering module (`hydrate/`, CJS + ESM with the
  // component styles inlined; only servers load it): 2.14 MB tarball, 12.46 MB
  // unpacked, 596 files, plus ~15% headroom.
  // #391 adds Password (0.36 MB, most of it its code and styles in both hydrate builds):
  // 2.48 MB tarball, 14.32 MB unpacked, 640 files, plus ~15% headroom.
  // #425 (InputOtp) after the 1.1.0 components Message, ProgressSpinner, Avatar, AvatarGroup,
  // Divider and InputMask: 2.76 MB tarball, 16.57 MB unpacked, 735 files, plus ~15% headroom.
  // #430 (Splitter) after Rating, Card, Panel, Fieldset, Toolbar and the theme kit: 3.09 MB tarball,
  // 18.87 MB unpacked, 862 files, plus ~15% headroom.
  // Sizes are MiB. Raise it deliberately, in the PR that needs it and with the reason in the PR text.
  const budget = { size: 3.6, unpackedSize: 21.7, entryCount: 990 };
  // run npm's own CLI through node (npm_execpath is set by npm run), so no shell is needed on Windows
  const packArgs = ["pack", "--dry-run", "--json", "--ignore-scripts"];
  const npmCli = process.env.npm_execpath;
  const [pack] = JSON.parse(
    execFileSync(npmCli ? process.execPath : "npm", npmCli ? [npmCli, ...packArgs] : packArgs, {
      cwd: "packages/core",
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }),
  );
  const mb = (bytes) => bytes / 1024 / 1024;
  const measured = { size: mb(pack.size), unpackedSize: mb(pack.unpackedSize), entryCount: pack.entryCount };
  const labels = { size: "tarball MB", unpackedSize: "unpacked MB", entryCount: "files" };
  for (const key of Object.keys(budget)) {
    if (measured[key] > budget[key]) {
      problems.push(`core: ${labels[key]} ${key === "entryCount" ? measured[key] : measured[key].toFixed(2)} exceeds the budget of ${budget[key]}`);
    }
  }
  packSummary = `; core ${measured.size.toFixed(2)} MB tarball, ${measured.unpackedSize.toFixed(2)} MB unpacked, ${measured.entryCount} files`;
}

if (problems.length) {
  console.error(`[packages] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[packages] OK: ${packages.length} package READMEs and metadata${packSummary}`);
