// Static guardrail for the showcase: every 0.7.0 component must have a route,
// sidebar link, docs page, demo, Pass Through registry, examples section and
// unstyled styles. Run after the core build.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPONENTS } from "../packages/core/src/app/data/components-meta.js";
import { SECTIONS } from "../packages/examples/shared/sections.js";
import { PASS_THROUGH_SECTIONS } from "../packages/core/src/app/data/pass-through-sections.js";
import { PT_DEMOS } from "../packages/core/src/app/data/pt-demos.js";
import { RELEASE_HIGHLIGHTS, compareVersions } from "../packages/core/src/app/data/release-notes.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const app = read("packages/core/src/app/App.js");
const sidebar = read("packages/core/src/index.html");
const docs = JSON.parse(read("packages/core/src/doc/docs.json"));
const problems = [];

const audited = [
  ["Dialog", "any-dialog", "/dialog"],
  ["Drawer", "any-drawer", "/drawer"],
  ["Tooltip", "any-tooltip", "/tooltip"],
  ["Popover", "any-popover", "/popover"],
  ["Menu", "any-menu", "/menu"],
  ["Menubar", "any-menubar", "/menubar"],
  ["Breadcrumb", "any-breadcrumb", "/breadcrumb"],
  ["ContextMenu", "any-contextmenu", "/contextmenu"],
  ["Toast", "any-toast", "/toast"],
  ["Paginator", "any-paginator", "/paginator"],
  ["DataTable", "any-data-table", "/data-table"],
  ["DatePicker", "any-date-picker", "/date-picker"],
  ["Tree", "any-tree", "/tree"],
  ["Accordion", "any-accordion", "/accordion"],
  ["ConfirmDialog", "any-confirm-dialog", "/confirm-dialog"],
  ["Skeleton", "any-skeleton", "/skeleton"],
  ["ProgressBar", "any-progress-bar", "/progress-bar"],
];

for (const [name, tag, path] of audited) {
  if (!app.includes(`path: "${path}"`)) problems.push(`${name}: missing route ${path}`);
  if (!app.includes(`import ${name} from`)) problems.push(`${name}: missing view import ${name}`);
  if (!app.includes(`view: ${name}`)) problems.push(`${name}: missing route view ${name}`);
  if (!sidebar.includes(`href="${path}"`)) problems.push(`${name}: missing sidebar link`);
  for (const ext of [".js", ".html"]) {
    const view = `packages/core/src/app/views/${name}/${name}${ext}`;
    if (!existsSync(join(root, view))) problems.push(`${name}: missing ${view}`);
  }
  if (!docs.components.some((component) => component.tag === tag)) {
    problems.push(`${name}: missing docs component ${tag}`);
  }
  if (!(PASS_THROUGH_SECTIONS[tag] || []).length) {
    problems.push(`${name}: missing Pass Through sections`);
  }
  if (!PT_DEMOS[tag]) {
    problems.push(`${name}: missing Pass Through demo data`);
  }
  if (!SECTIONS.some((section) => section.tag === tag)) {
    problems.push(`${name}: missing examples section for ${tag}`);
  }
  const pageDir = join(root, "packages/core/src/components/app-showcase/pages", tag.replace(/^any-/, ""));
  if (!existsSync(pageDir) || !readdirSync(pageDir, { recursive: true }).some((file) => String(file).endsWith(".tsx"))) {
    problems.push(`${name}: missing showcase demo component`);
  }
  const demoFiles = existsSync(pageDir)
    ? readdirSync(pageDir, { recursive: true })
        .map((file) => String(file))
        .filter((file) => file.endsWith(".tsx"))
    : [];
  for (const file of demoFiles) {
    const source = readFileSync(join(pageDir, file), "utf8");
    if (!source.includes("<app-code")) continue;
    if (
      !source.includes("basic:") ||
      !source.includes("html:") ||
      !source.includes("javascript:")
    ) {
      problems.push(
        `${name}: ${file} needs basic, html and javascript code examples`
      );
    }
    const basicExample = source.match(/basic:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";
    const htmlExample = source.match(/html:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";
    const jsExample = source.match(/javascript:\s*`([\s\S]*?)`,\s*\r?\n  \};/)?.[1]?.trim() || "";
    if (
      jsExample &&
      (jsExample.length < 60 ||
        (!/document\.(querySelector|querySelectorAll|getElementById|getElementsByName)/.test(jsExample) &&
          !/from "@anywhere-ui\/core"/.test(jsExample)))
    ) {
      problems.push(`${name}: ${file} JavaScript example needs real data and a DOM lookup`);
    }    if (basicExample && htmlExample && basicExample === htmlExample) {
      problems.push(`${name}: ${file} basic and html code examples must differ`);
    }    const strictDemoTags = new Set([
      "any-paginator",
      "any-data-table",
      "any-date-picker",
      "any-tree",
      "any-accordion",
      "any-confirm-dialog",
      "any-skeleton",
      "any-progress-bar",
    ]);
    if (strictDemoTags.has(tag)) {
      const js = source.match(/javascript:\s*`([\s\S]*?)`,?\s*\n\s*\};/)?.[1]?.trim() || "";
      const html = source.match(/html:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";      const basic = source.match(/basic:\s*`([\s\S]*?)`/)?.[1]?.trim() || "";
      if (!basic || basic === html || basic.length >= html.length) {
        problems.push(`${name}: ${file} needs a short basic and a fuller html example`);
      }
      if (js.length < 60 || !/document\.(querySelector|getElementById)/.test(js)) {
        problems.push(`${name}: ${file} needs a real JavaScript example with a DOM lookup`);
      }
      if (/\[[a-zA-Z]+\]=|\(aOn[A-Z]/.test(html)) {
        problems.push(`${name}: ${file} HTML example contains framework-only bindings`);
      }
    }    const hasTitle = /textTitle=/.test(source) && /textId=/.test(source);
    const hasDescription =
      /<app-docsectiontext[\s\S]*?<p>[\s\S]*?[A-Za-z][\s\S]*?<\/p>/.test(
        source
      );
    if (
      !source.includes("<app-docsectiontext") ||
      !hasTitle ||
      !hasDescription
    ) {
      problems.push(
        `${name}: ${file} needs a section title and a non-empty description`
      );
    }
  }
  const scss = `packages/core/src/components/${tag.replace(/^any-/, "")}/${tag.replace(/^any-/, "")}.scss`;
  if (existsSync(join(root, scss)) && !read(scss).includes(":host(.any-unstyled)")) {
    problems.push(`${name}: missing unstyled reset in ${scss}`);
  }
  const view = read(`packages/core/src/app/views/${name}/${name}.js`);
  const sectionCount = (view.match(/id: "/g) || []).length;
  if (sectionCount < 4) {
    problems.push(`${name}: expected at least 4 On this page sections, got ${sectionCount}`);
  }
  const sectionIds = Array.from(view.matchAll(/\{\s*id:\s*"([^"]+)"/g)).map(
    (match) => match[1]
  );
  if (sectionIds.includes("basic") && sectionIds[0] !== "basic") {
    problems.push(`${name}: the Basic section must be first`);
  }
}

if (SECTIONS.length !== COMPONENTS.length) {
  problems.push(
    `examples sections (${SECTIONS.length}) do not match component metadata (${COMPONENTS.length})`
  );
}

// Release notes (/release-notes): the versions and their changes come from
// CHANGELOG.md, the story of each release from release-notes.js. The version
// being prepared (packages/core/package.json, bumped in the release PR) needs
// its story, so a release cannot ship with a bare entry.
const coreVersion = JSON.parse(read("packages/core/package.json")).version;
const curatedVersions = RELEASE_HIGHLIGHTS.map((release) => release.version);
if (!curatedVersions.includes(coreVersion)) {
  problems.push(
    `release notes: packages/core is ${coreVersion}, but src/app/data/release-notes.js has no entry for it`
  );
}
if (new Set(curatedVersions).size !== curatedVersions.length) {
  problems.push("release notes: a version is listed twice in src/app/data/release-notes.js");
}
if ([...curatedVersions].sort(compareVersions).join() !== curatedVersions.join()) {
  problems.push("release notes: src/app/data/release-notes.js must list the versions newest first");
}
for (const release of RELEASE_HIGHLIGHTS) {
  if (!release.title || !release.summary) {
    problems.push(`release notes ${release.version}: title and summary are required`);
  }
  for (const highlight of release.highlights ?? []) {
    if (!highlight.icon || !highlight.title || !highlight.text) {
      problems.push(`release notes ${release.version}: "${highlight.title}" needs an icon, a title and a text`);
    }
    if (highlight.media?.type === "image") {
      for (const theme of ["light", "dark"]) {
        const image = `packages/core/src/assets/images/release-notes/${highlight.media.image}-${theme}.webp`;
        if (!existsSync(join(root, image))) problems.push(`release notes ${release.version}: missing ${image}`);
      }
      if (!highlight.media.alt) problems.push(`release notes ${release.version}: "${highlight.title}" image needs alt text`);
    }
  }
}

// The Tailwind CSS guide (/tailwind): its sample page loads the compiled, tracked
// sample.css, which has to follow sample.html and sample.input.css.
for (const [name, route] of [
  ["Tailwind CSS guide", "/tailwind"],
  ["CSS frameworks guide", "/css-frameworks"],
]) {
  if (!app.includes(`path: "${route}"`) || !sidebar.includes(`href="${route}"`)) {
    problems.push(`${name}: missing the ${route} route or sidebar link`);
  }
}
const tailwindSample = spawnSync(process.execPath, ["scripts/build-tailwind-sample.mjs", "--check"], {
  cwd: join(root, "packages/core"),
  encoding: "utf8",
});
if (tailwindSample.status !== 0) {
  problems.push((tailwindSample.stderr || tailwindSample.stdout || "Tailwind sample check failed").trim());
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(
  `[showcase] OK: ${COMPONENTS.length} components, ${SECTIONS.length} example sections, ${audited.length} audited pages, release notes for ${RELEASE_HIGHLIGHTS.length} versions`
);
