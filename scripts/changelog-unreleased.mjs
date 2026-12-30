#!/usr/bin/env node
/**
 * Generates CHANGELOG.md sections from GitHub issues, grouped like the project
 * always has (see `.grenrc.json` → `groupBy`).
 *
 * Default mode keeps the `## [Unreleased]` section up to date from the closed
 * issues of the next release: the lowest open X.Y.Z milestone (later releases,
 * such as 1.0.0 while 0.13.0 is in progress, can be open too) that CHANGELOG.md does not
 * list as released yet. This is what you run while a release is still in progress.
 *
 * The section also lists the open issues of that milestone the branch closes
 * (`Closes #n` in its commits or its pull request, or `--closes n`): a pull
 * request cannot see its own issue closed, as it closes at the merge. A
 * milestone without closed issues still gets the section, so the next release
 * is always visible (the release notes show it as upcoming).
 *
 * `--release` renders the same issues as a dated, tag-linked section and
 * replaces the Unreleased block, which is what you run when cutting the release;
 * it opens the Unreleased section of the following milestone at once.
 *
 * `--check` is the audit (`npm run audit:changelog`, CI on every pull request):
 * it fails when the committed Unreleased section is missing or does not list
 * exactly those issues.
 *
 * Usage:
 *   GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased
 *   GITHUB_TOKEN=$(gh auth token) npm run generate-changelog     # --release
 *
 * Flags:
 *   --release   render a "## [vX.Y.Z](tree/vX.Y.Z) (dd/mm/yyyy)" section
 *               (version taken from the open milestone title)
 *   --milestone X.Y.Z  use this open milestone instead of the lowest open one
 *   --dry-run   print the generated section instead of writing CHANGELOG.md
 *   --closes n[,m]  issues this branch closes, before a commit names them
 *   --check     fail when the committed Unreleased section is stale
 *
 * A token is read from GITHUB_TOKEN / GREN_GITHUB_TOKEN, or from `gh auth token`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const changelogPath = path.join(root, "CHANGELOG.md");
const grenrcPath = path.join(root, ".grenrc.json");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const release = args.includes("--release");
const milestoneIndex = args.indexOf("--milestone");
const requestedMilestone = milestoneIndex >= 0 ? args[milestoneIndex + 1] : null;
const check = args.includes("--check");
const closesIndex = args.indexOf("--closes");
const closesArg = closesIndex >= 0 ? args[closesIndex + 1] : null;

const grenrc = JSON.parse(fs.readFileSync(grenrcPath, "utf8"));
const { username, repo } = grenrc;
const groupBy = grenrc.groupBy ?? {};
const ignoreLabels = grenrc.ignoreIssuesWith ?? [];

function getToken() {
  const fromEnv =
    process.env.GITHUB_TOKEN ||
    process.env.GREN_GITHUB_TOKEN ||
    process.env.GH_TOKEN;
  if (fromEnv) return fromEnv;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    console.error(
      "No GitHub token. Set GITHUB_TOKEN (e.g. `GITHUB_TOKEN=$(gh auth token)`) and retry."
    );
    process.exit(1);
  }
}

const token = getToken();

async function api(urlPath) {
  const res = await fetch(`https://api.github.com${urlPath}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "anywhere-ui-changelog",
    },
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${urlPath}`);
  }
  return res.json();
}

async function paginate(urlPath) {
  const items = [];
  for (let page = 1; ; page++) {
    const sep = urlPath.includes("?") ? "&" : "?";
    const batch = await api(`${urlPath}${sep}per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) break;
  }
  return items;
}

function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

const milestones = await api(
  `/repos/${username}/${repo}/milestones?state=open&per_page=100`
);
// A version with a dated section in CHANGELOG.md is released. Its milestone should be
// closed at the release; one left open must not become "the next release", or this
// script would replace the released section with an Unreleased one (the preview deploy
// then showed 0.13.0 as upcoming).
const releasedVersions = new Set(
  [...fs.readFileSync(changelogPath, "utf8").matchAll(/^## \[v(\d+\.\d+\.\d+)\]\([^)]*\) \(\d{2}\/\d{2}\/\d{4}\)/gm)].map(
    (match) => match[1]
  )
);
const openVersions = milestones.filter((m) => /^\d+\.\d+\.\d+$/.test(m.title));
for (const m of openVersions.filter((m) => releasedVersions.has(m.title))) {
  console.warn(`Milestone ${m.title} is still open, but CHANGELOG.md lists it as released: skipped (close it).`);
}
// The next release is the lowest open, unreleased version: later milestones (1.0.0, 1.1.0)
// are planned at the same time and must not take the next release's issues.
const lowestOpen = (skip = []) =>
  openVersions
    .filter((m) => !releasedVersions.has(m.title) && !skip.includes(m.title))
    .sort((a, b) => compareVersions(a.title, b.title))[0];
const next = requestedMilestone ? milestones.find((m) => m.title === requestedMilestone) : lowestOpen();

if (!next) {
  if (release) {
    console.error("No open semantic-version milestone to release from.");
    process.exit(1);
  }
  console.log("No open semantic-version milestone — Unreleased section left as is.");
  process.exit(0);
}

const labelOf = (issue) =>
  (issue.labels ?? []).map((l) => (typeof l === "string" ? l : l.name));
const listable = (issue) => !issue.pull_request && !labelOf(issue).some((l) => ignoreLabels.includes(l));

/**
 * The issues a branch closes when it merges: `Closes #n` (close, fix, resolve) in
 * its commits since origin/main, in the pull request's description on GitHub
 * Actions, and `--closes n,m`. A pull request cannot list its own issue as closed
 * (it closes at the merge), so the Unreleased section names it beforehand.
 */
function closingReferences() {
  const numbers = new Set(closesArg ? closesArg.split(",").map((n) => Number(n.replace(/^#/, ""))) : []);
  const scan = (text) => {
    for (const match of String(text ?? "").matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+#(\d+)\b/gi)) {
      numbers.add(Number(match[1]));
    }
  };
  try {
    const base = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { encoding: "utf8" }).trim();
    scan(execFileSync("git", ["log", "--format=%B", `${base}..HEAD`], { encoding: "utf8" }));
  } catch {
    // no origin/main (a shallow checkout): the description and --closes still count
  }
  if (process.env.GITHUB_EVENT_PATH) {
    try {
      scan(JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")).pull_request?.body);
    } catch {
      // not a pull request event
    }
  }
  return [...numbers].filter((n) => Number.isInteger(n) && n > 0);
}

/** The milestone's closed issues, plus the open ones this branch closes. */
async function issuesOf(milestone, { withClosing }) {
  const closed = (
    await paginate(`/repos/${username}/${repo}/issues?state=closed&milestone=${milestone.number}`)
  ).filter(listable);
  const known = new Set(closed.map((issue) => issue.number));
  const closing = [];
  if (withClosing) {
    for (const number of closingReferences()) {
      if (known.has(number)) continue;
      const issue = await api(`/repos/${username}/${repo}/issues/${number}`);
      if (issue.state === "open" && issue.milestone?.number === milestone.number && listable(issue)) {
        closing.push(issue);
      }
    }
  }
  return { issues: [...closed, ...closing].sort((a, b) => a.number - b.number), closing };
}

const issueLine = (issue) =>
  `- ${issue.title} [#${issue.number}](https://github.com/${username}/${repo}/issues/${issue.number})`;

/** The grouped issue lists of a section, and the issues no group label matched. */
function render(issues) {
  const grouped = new Map();
  for (const heading of Object.keys(groupBy)) grouped.set(heading, []);
  const assigned = new Set();
  for (const issue of issues) {
    const labels = labelOf(issue);
    for (const [heading, wanted] of Object.entries(groupBy)) {
      if (labels.some((l) => wanted.includes(l))) {
        grouped.get(heading).push(issue);
        assigned.add(issue.number);
        break;
      }
    }
  }
  const leftovers = issues.filter((i) => !assigned.has(i.number));
  if (leftovers.length) grouped.set("Other Changes:", leftovers);
  let body = "";
  for (const [heading, list] of grouped) {
    if (!list.length) continue;
    body += `\n **${heading}**\n\n`;
    body += list.map(issueLine).join("\n") + "\n";
  }
  // an empty milestone still gets its section, so the next release is always visible
  if (!body) body = "\n_Nothing has closed in this milestone yet._\n";
  return { body, leftovers };
}

const unreleasedSection = (milestone, body) =>
  `## [Unreleased]\n` +
  `<!-- generated by scripts/changelog-unreleased.mjs from milestone ${milestone.title} -->` +
  `\n${body}\n---\n`;

function releasedSection(version, body) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const date = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  return (
    `## [v${version}](https://github.com/${username}/${repo}/tree/v${version}) (${date})\n` +
    `\n${body}\n---\n`
  );
}

const changelog = fs.readFileSync(changelogPath, "utf8");
const header = "# Changelog\n";
// the section up to the next version heading or the end of the file (`$` would stop at
// the end of the first line with the `m` flag, which finding it after the header needs)
const unreleasedRe = /^## \[Unreleased\][\s\S]*?(?=\n## \[|(?![\s\S]))/m;

if (check) {
  // The audit: the committed Unreleased section lists exactly the milestone's closed
  // issues and the ones this branch closes, like `changes.js` keeps the badges current.
  const { issues } = await issuesOf(next, { withClosing: true });
  const committed = changelog.match(unreleasedRe)?.[0];
  const listed = new Set([...(committed ?? "").matchAll(/\[#(\d+)\]\(/g)].map((match) => Number(match[1])));
  const expected = new Set(issues.map((issue) => issue.number));
  const problems = [];
  if (!committed) problems.push("CHANGELOG.md has no ## [Unreleased] section");
  else if (!committed.includes(`from milestone ${next.title} -->`)) {
    problems.push(`the Unreleased section is not the one of milestone ${next.title}`);
  }
  const missing = [...expected].filter((n) => !listed.has(n));
  const extra = [...listed].filter((n) => !expected.has(n));
  if (missing.length) problems.push(`missing ${missing.map((n) => `#${n}`).join(", ")}`);
  if (extra.length) problems.push(`not closed in milestone ${next.title}: ${extra.map((n) => `#${n}`).join(", ")}`);
  if (problems.length) {
    console.error(`[changelog] The Unreleased section is stale (${problems.join("; ")}).`);
    console.error(
      "Run `GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased` on the branch " +
        "(add `-- --closes <issue>` before the commit that closes it exists) and commit CHANGELOG.md."
    );
    process.exit(1);
  }
  console.log(`[changelog] OK: Unreleased lists the ${expected.size} issue(s) of milestone ${next.title}.`);
  process.exit(0);
}

const { issues, closing } = await issuesOf(next, { withClosing: !release });
const { body, leftovers } = render(issues);
let section = release ? releasedSection(next.title, body) : unreleasedSection(next, body);

// A release opens the next milestone's Unreleased section at once, so the changelog
// and the release notes show what comes next from the first day.
const following = release ? lowestOpen([next.title]) : null;
if (following) {
  const { issues: upcoming } = await issuesOf(following, { withClosing: false });
  section = `${unreleasedSection(following, render(upcoming).body)}\n${section}`;
}

if (dryRun) {
  console.log(section);
  console.log(
    `\n(${issues.length} issues in milestone ${next.title}, ${closing.length} closed by this branch, ` +
      `${leftovers.length} without a known label)`
  );
  process.exit(0);
}

if (!changelog.startsWith(header)) {
  console.error(`CHANGELOG.md does not start with "${header.trim()}".`);
  process.exit(1);
}

const rest = changelog.slice(header.length).replace(/^\n+/, "");
const releaseHeading = `## [v${next.title}]`;
const cleanedRest = rest
  .split(/(?=^## \[)/m)
  .filter((part) => !part.startsWith(releaseHeading))
  .join("")
  .replace(/^\n+/, "");

let nextText;
if (unreleasedRe.test(cleanedRest)) {
  // keep the separator the section ends with, so a refresh changes only the issues
  nextText = cleanedRest.replace(unreleasedRe, () => section);
} else {
  nextText = `${section}\n${cleanedRest}`;
}

fs.writeFileSync(
  changelogPath,
  `${header}\n${nextText.replace(/\n{3,}/g, "\n\n")}`
);

console.log(
  (release ? `Released ${next.title}` : `Updated "Unreleased"`) +
    ` in CHANGELOG.md from milestone ${next.title}: ${issues.length} issues ` +
    `(${closing.length} closed by this branch, ${leftovers.length} without a known label).` +
    (following ? ` Opened "Unreleased" for milestone ${following.title}.` : "")
);
