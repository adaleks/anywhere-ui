import { existsSync, readFileSync } from "node:fs";

const packages = [
  ["core", "packages/core"],
  ["react", "packages/react"],
  ["vue", "packages/vue"],
  ["svelte", "packages/svelte"],
  ["angular", "packages/angular/projects/anywhere-ui"],
];
const problems = [];
const required = {
  core: ["showAnimation", "hideAnimation", "setupConfig", "isOpened", "fadeScaleIn"],
  react: ["unstyled", "isOpened", "showAnimation"],
  vue: ["unstyled", "isOpened", "showAnimation"],
  angular: ["unstyled", "isOpened", "Angular 22"],
  svelte: ["showAnimation", "isOpened"],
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
for (const term of ["Svelte", "37 components", "any-overlay", "AutoComplete", "DatePicker", "DataTable", "Pass Through"]) {
  if (!rootReadme.includes(term)) problems.push(`root README must mention "${term}"`);
}
for (const asset of ["assets/readme/showcase-light.png", "assets/readme/showcase-dark.png", "assets/readme/docs-dark.png"]) {
  if (!rootReadme.includes(asset)) problems.push(`root README is missing screenshot reference ${asset}`);
  if (!existsSync(asset)) problems.push(`root README screenshot does not exist: ${asset}`);
}

const exampleReadme = readFileSync("packages/examples/README.md", "utf8");
if (!exampleReadme.includes("37 components")) problems.push("examples: README component count is stale");
if (exampleReadme.includes("35 components") || exampleReadme.includes("34 components") || exampleReadme.includes("32 components") || exampleReadme.includes("31 components") || exampleReadme.includes("27 components") || exampleReadme.includes("14 components")) problems.push("examples: README still has an old component count");

const core = JSON.parse(readFileSync("packages/core/package.json", "utf8"));
if (core.homepage !== "https://adaleks.github.io/anywhere-ui-showcase-production") {
  problems.push("core: homepage must point at the production showcase");
}

if (problems.length) {
  console.error(`[packages] ${problems.length} problem(s):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[packages] OK: ${packages.length} package READMEs and metadata`);
