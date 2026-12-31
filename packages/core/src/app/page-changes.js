// The "what changed" badges and lists of the showcase (#407), from data/changes.js:
// the sidebar and the /components cards show a badge, component and guide pages list
// their changes under the header, the release notes their deprecations and breaking changes.

import { ALL_CHANGES, CHANGE_TYPES, badgeFor, changesFor, isUpcoming, releasedVersion } from "./data/changes.js";
import { COMPONENTS } from "./data/components-meta.js";
import { compareVersions } from "./data/release-notes.js";
import { appUrl, routeFromUrl } from "./navigation.js";

const ISSUES = "https://github.com/adaleks/anywhere-ui/issues";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

/** `code` spans for `backticks`, everything else escaped. */
const inline = (value) => escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");

const describe = (badge) => `${badge.label} in ${badge.version}${badge.upcoming ? ", upcoming" : ""}`;

/** A badge: the label for the eye, "(new in 0.13.0)" for a screen reader, the tooltip "New in 0.13.0". */
export const badgeHtml = (badge) =>
  `<span class="change-badge change-badge--${badge.type}" title="${escapeHtml(describe(badge))}">` +
  `<span aria-hidden="true">${escapeHtml(badge.label)}</span>` +
  `<span class="change-badge__sr"> (${escapeHtml(describe(badge).toLowerCase())})</span></span>`;

/** The badge of a route as HTML, or "". */
export const routeBadgeHtml = (path, released = releasedVersion()) => {
  const badge = badgeFor(path, released);
  return badge ? badgeHtml(badge) : "";
};

/** Adds the badges to the sidebar links (`data-label` keeps the name for the sidebar filter). */
export const decorateSidebar = (root = document, released = releasedVersion()) => {
  root.querySelectorAll(".nav__link[data-link]").forEach((link) => {
    if (link.querySelector(".change-badge")) return;
    link.dataset.label = link.textContent.trim();
    const html = routeBadgeHtml(routeFromUrl(link.href), released);
    if (html) {
      link.classList.add("nav__link--badged");
      link.insertAdjacentHTML("beforeend", html);
    }
  });
};

/** The renames of a deprecation: listed, or behind a toggle when there are many. */
const renamesHtml = (change) => {
  if (!change.names?.length) return "";
  const list = `<ul>${change.names
    .map((name) => `<li><code>${escapeHtml(name.from)}</code> <span aria-label="becomes">→</span> <code>${escapeHtml(name.to)}</code></li>`)
    .join("")}</ul>`;
  return change.names.length > 4
    ? `<details class="page-changes__names"><summary>The ${change.names.length} renames</summary>${list}</details>`
    : `<div class="page-changes__names">${list}</div>`;
};

const itemHtml = (change) => `
    <li class="page-changes__item">
      ${badgeHtml({ type: change.type, label: CHANGE_TYPES[change.type].label, version: change.version, upcoming: false })}
      <div class="page-changes__text">
        <p>${inline(change.text)}${
          change.issue
            ? ` <a href="${ISSUES}/${change.issue}" target="_blank" rel="noopener">#${change.issue}</a>`
            : ""
        }</p>${renamesHtml(change)}${
          (change.type === "deprecated" || change.type === "breaking") && change.anchor
            ? `<a class="page-changes__guide" href="${appUrl("migration")}#${change.anchor}" data-link>How to migrate</a>`
            : ""
        }
      </div>
    </li>`;

/** The changes of a route under its header, grouped by version (newest first), or "". */
export const pageChangesHtml = (path, released = releasedVersion(), all = ALL_CHANGES) => {
  const changes = changesFor(path, released, all);
  if (!changes.length) return "";
  const versions = [...new Set(changes.map((change) => change.version))].sort(compareVersions);
  return `
  <section class="page-changes" aria-label="What changed">
    ${versions
      .map((version) => {
        const upcoming = isUpcoming(version, released);
        return `
    <div class="page-changes__version">
      <h2 class="page-changes__title">
        <i class="iconify" data-icon="fa-solid:bullhorn" aria-hidden="true"></i>
        ${upcoming ? "Coming in" : "What's changed in"} ${escapeHtml(version)}
        ${upcoming ? `<span class="page-changes__upcoming">Upcoming</span>` : ""}
      </h2>
      <ul class="page-changes__list">${changes
        .filter((change) => change.version === version)
        .map(itemHtml)
        .join("")}
      </ul>
    </div>`;
      })
      .join("")}
    <a class="page-changes__more" href="${appUrl("release-notes")}" data-link>All changes in the release notes
      <i class="iconify" data-icon="fa-solid:arrow-right" aria-hidden="true"></i></a>
  </section>`;
};

/** Fills the `[data-page-changes]` placeholder of a guide page. */
export const renderPageChanges = (root, path, released = releasedVersion()) => {
  const slot = root.querySelector("[data-page-changes]");
  if (slot) slot.innerHTML = pageChangesHtml(path, released);
};

/**
 * The deprecations and breaking changes of a release for the release notes, grouped by
 * page. `version` null is the next release: the changes newer than `latestReleased`.
 */
export const releaseApiChangesHtml = (version, latestReleased, all = ALL_CHANGES) => {
  const changes = all.filter(
    (change) =>
      (change.type === "breaking" || change.type === "deprecated") &&
      (version ? change.version === version : !latestReleased || isUpcoming(change.version, latestReleased))
  );
  if (!changes.length) return "";
  const pages = [...new Set(changes.map((change) => change.path))];
  const pageName = (path) => COMPONENTS.find((component) => component.path === path)?.name ?? path.slice(1);
  // a deprecation: its kind and renames; a breaking change: the badge and its text, or the
  // badge, the kind and the renames its removal applies
  const breakingBadge = (change) =>
    change.type === "breaking"
      ? `${badgeHtml({ type: change.type, label: CHANGE_TYPES[change.type].label, version: change.version, upcoming: false })} `
      : "";
  const describe = (change) =>
    change.names?.length
      ? `${breakingBadge(change)}<span class="rn-api__kind">${escapeHtml(change.kind ?? "Renamed")}:</span> ${change.names
          .map((name) => `<code>${escapeHtml(name.from)}</code> → <code>${escapeHtml(name.to)}</code>`)
          .join(", ")}`
      : `${badgeHtml({ type: change.type, label: CHANGE_TYPES[change.type].label, version: change.version, upcoming: false })} ${inline(change.text)}`;
  return `
    <details class="rn-changes rn-api">
      <summary>Deprecations and breaking changes <span class="rn-changes__count">${pages.length}</span></summary>
      <p class="rn-api__intro">${
        changes.some((change) => change.type === "deprecated")
          ? "Deprecated names keep working, next to their replacement, until the next major release."
          : "These names are gone: <code>npx @anywhere-ui/migrate</code> renames them in an app."
      }
        <a href="${appUrl("migration")}" data-link>Migrating to 1.0</a> lists every one.</p>
      <ul class="rn-api__list">${pages
        .sort((a, b) => pageName(a).localeCompare(pageName(b)))
        .map(
          (path) => `
        <li>
          <a href="${appUrl(path)}" data-link>${escapeHtml(pageName(path))}</a>
          <ul>${changes
            .filter((change) => change.path === path)
            .map(
              (change) => `<li>${describe(change)}${
                change.issue ? ` <a href="${ISSUES}/${change.issue}" target="_blank" rel="noopener">#${change.issue}</a>` : ""
              }</li>`
            )
            .join("")}</ul>
        </li>`
        )
        .join("")}
      </ul>
    </details>`;
};
