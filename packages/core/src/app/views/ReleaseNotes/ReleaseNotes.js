import AbstractView from "../AbstractView.js";
import { RELEASE_HIGHLIGHTS, compareVersions } from "../../data/release-notes.js";
import { appUrl } from "../../navigation.js";
import { releaseApiChangesHtml } from "../../page-changes.js";

const REPO = "https://github.com/adaleks/anywhere-ui";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

/** `code` spans for `backticks`, everything else escaped. */
const inline = (value) => escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");

/**
 * Parses CHANGELOG.md into versions: `## [vX.Y.Z](…) (dd/mm/yyyy)` or
 * `## [Unreleased]` headings, ` **Group:**` lines and `- text [#n](url)` items.
 */
export const parseChangelog = (markdown) => {
  const versions = [];
  let current;
  let group;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^## \[(v?[\d.]+|Unreleased)\](?:\([^)]*\))?(?:\s*\((\d{2})\/(\d{2})\/(\d{4})\))?/);
    if (heading) {
      const [, name, day, month, year] = heading;
      current = {
        version: name === "Unreleased" ? null : name.replace(/^v/, ""),
        date: year ? `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}` : null,
        groups: [],
      };
      versions.push(current);
      group = undefined;
      continue;
    }
    const groupLine = line.match(/^\s*\*\*(.+?):?\*\*\s*$/);
    if (current && groupLine) {
      group = { title: groupLine[1].replace(/:$/, ""), items: [] };
      current.groups.push(group);
      continue;
    }
    const item = line.match(/^- (.+?)(?:\s*\[#(\d+)\]\(([^)]+)\))?\s*$/);
    if (current && group && item) {
      group.items.push({ text: item[1], issue: item[2], url: item[3] });
    }
  }
  return versions;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** A summary for a version without curated highlights, from its changelog groups. */
const summarize = (groups) => {
  const count = (pattern) =>
    groups.filter((group) => pattern.test(group.title)).reduce((total, group) => total + group.items.length, 0);
  const parts = [
    plural(count(/feature|enhancement/i), "new feature or enhancement", "new features and enhancements"),
    plural(count(/fix|bug/i), "fix", "fixes"),
    plural(count(/doc/i), "documentation change", "documentation changes"),
  ].filter((part) => !part.startsWith("0 "));
  if (!parts.length) return "";
  const last = parts.pop();
  return `${parts.length ? `${parts.join(", ")} and ${last}` : last}.`;
};

/**
 * The releases to show, newest first. CHANGELOG.md decides which versions
 * exist; the curated highlights add the story. `## [Unreleased]` belongs to the
 * oldest curated version the changelog does not list yet (the next one), or
 * shows as "Next" when there is none; a curated version further ahead is
 * listed as upcoming without changes.
 */
export const mergeReleases = (highlights, changelog) => {
  const curated = new Map(highlights.map((release) => [release.version, release]));
  const listed = new Set(changelog.filter((entry) => entry.version).map((entry) => entry.version));
  const unreleased = changelog.find(
    (entry) => entry.version === null && entry.groups.some((group) => group.items.length)
  );
  const pending = highlights.map((release) => release.version).filter((version) => !listed.has(version));
  pending.sort(compareVersions);

  const release = (version, entry, upcoming) => {
    const story = (version && curated.get(version)) || {};
    const groups = entry?.groups ?? [];
    return {
      title: version ? `AnywhereUI ${version}` : "The next release",
      summary: summarize(groups),
      ...story,
      version,
      date: upcoming ? null : entry?.date ?? null,
      groups,
      upcoming,
      released: !upcoming,
    };
  };

  const upcoming = pending.map((version, index) =>
    release(version, index === pending.length - 1 ? unreleased : null, true)
  );
  if (unreleased && !pending.length) upcoming.push(release(null, unreleased, true));
  const released = changelog
    .filter((entry) => entry.version)
    .sort((a, b) => compareVersions(a.version, b.version))
    .map((entry) => release(entry.version, entry, false));
  return [...upcoming, ...released];
};

const imageMedia = (media) => {
  const src = (theme) => appUrl(`assets/images/release-notes/${media.image}-${theme}.webp`);
  return `
    <figure class="rn-media rn-media--image">
      <a href="${src("light")}" target="_blank" rel="noopener" class="rn-media__light">
        <img src="${src("light")}" alt="${escapeHtml(media.alt)}" width="1600" height="1000" loading="lazy" />
      </a>
      <a href="${src("dark")}" target="_blank" rel="noopener" class="rn-media__dark">
        <img src="${src("dark")}" alt="${escapeHtml(media.alt)}" width="1600" height="1000" loading="lazy" />
      </a>
    </figure>`;
};

const ssrMedia = (media) => `
  <figure class="rn-media rn-media--ssr" aria-label="Next.js, Nuxt, Angular SSR and SvelteKit render Declarative Shadow DOM">
    <div class="rn-ssr__frameworks">
      <span><i class="iconify" data-icon="simple-icons:nextdotjs"></i> Next.js</span>
      <span><i class="iconify" data-icon="simple-icons:nuxtdotjs"></i> Nuxt</span>
      <span><i class="iconify" data-icon="fa-brands:angular"></i> Angular SSR</span>
      <span><i class="iconify" data-icon="simple-icons:svelte"></i> SvelteKit</span>
    </div>
    <div class="rn-ssr__arrow" aria-hidden="true"><i class="iconify" data-icon="fa-solid:arrow-down"></i></div>
    <pre class="rn-code"><code><span class="rn-code__tag">&lt;any-button</span> <span class="rn-code__attr">label</span>=<span class="rn-code__str">"Save"</span><span class="rn-code__tag">&gt;</span>
  <span class="rn-code__tag">&lt;template</span> <span class="rn-code__attr">shadowrootmode</span>=<span class="rn-code__str">"open"</span><span class="rn-code__tag">&gt;</span>
    <span class="rn-code__tag">&lt;style&gt;</span><span class="rn-code__dim">…</span><span class="rn-code__tag">&lt;/style&gt;</span>
    <span class="rn-code__tag">&lt;button</span> <span class="rn-code__attr">class</span>=<span class="rn-code__str">"any-button"</span><span class="rn-code__tag">&gt;</span>Save<span class="rn-code__tag">&lt;/button&gt;</span>
  <span class="rn-code__tag">&lt;/template&gt;</span>
<span class="rn-code__tag">&lt;/any-button&gt;</span></code></pre>
    <figcaption>${escapeHtml(media.caption ?? "Styled before JavaScript runs, hydrated without mismatches.")}</figcaption>
  </figure>`;

const formsMedia = () => `
  <figure class="rn-media rn-media--forms" aria-label="A form with AnywhereUI controls submitted with FormData">
    <pre class="rn-code"><code><span class="rn-code__tag">&lt;form</span> <span class="rn-code__attr">id</span>=<span class="rn-code__str">"profile"</span><span class="rn-code__tag">&gt;</span>
  <span class="rn-code__tag">&lt;any-input-text</span> <span class="rn-code__attr">name</span>=<span class="rn-code__str">"name"</span><span class="rn-code__tag">&gt;&lt;/any-input-text&gt;</span>
  <span class="rn-code__tag">&lt;any-dropdown</span> <span class="rn-code__attr">name</span>=<span class="rn-code__str">"city"</span><span class="rn-code__tag">&gt;&lt;/any-dropdown&gt;</span>
  <span class="rn-code__tag">&lt;any-autocomplete</span> <span class="rn-code__attr">name</span>=<span class="rn-code__str">"stack"</span> <span class="rn-code__attr">multiple</span><span class="rn-code__tag">&gt;&lt;/any-autocomplete&gt;</span>
<span class="rn-code__tag">&lt;/form&gt;</span>

<span class="rn-code__kw">new</span> FormData(profile);
<span class="rn-code__dim">// name=Ada · city=BEG · stack=react,svelte</span></code></pre>
  </figure>`;

const migrateMedia = (media) => `
  <figure class="rn-media rn-media--migrate" aria-label="npx @anywhere-ui/migrate renaming deprecated names in an Angular template">
    <pre class="rn-code"><code><span class="rn-code__dim">$</span> npx @anywhere-ui/migrate --dry-run
src/app/orders.component.html: 3 renames
  <span class="rn-code__dim">2</span>  <span class="rn-code__del">- &lt;any-confirm-dialog (accept)="remove()"&gt;</span>
     <span class="rn-code__add">+ &lt;any-confirm-dialog (aOnAccept)="remove()"&gt;</span>
  <span class="rn-code__dim">5</span>  <span class="rn-code__del">- (editInit)="onEditInit($event)"</span>
     <span class="rn-code__add">+ (aOnEditInit)="onEditInit($event)"</span>
  <span class="rn-code__dim">9</span>  <span class="rn-code__del">- &lt;any-input-number [anyAriaRequired]="true"&gt;</span>
     <span class="rn-code__add">+ &lt;any-input-number [required]="true"&gt;</span>

<span class="rn-code__dim">Would rename 3 names in 1 file.</span></code></pre>
    <figcaption>${escapeHtml(media.caption ?? "The old names keep working until 1.0; the codemod moves an app in one step.")}</figcaption>
  </figure>`;

const renderMedia = (media) => {
  if (!media) return "";
  if (media.type === "image") return imageMedia(media);
  if (media.type === "ssr") return ssrMedia(media);
  if (media.type === "forms") return formsMedia();
  if (media.type === "migrate") return migrateMedia(media);
  return "";
};

const renderHighlight = (highlight) => `
  <article class="rn-highlight${highlight.media ? " rn-highlight--media" : ""}">
    <div class="rn-highlight__copy">
      <span class="rn-highlight__icon"><i class="iconify" data-icon="${highlight.icon}"></i></span>
      <h3>${escapeHtml(highlight.title)}</h3>
      <p>${inline(highlight.text)}</p>
      ${
        highlight.link
          ? `<a class="rn-link" href="${appUrl(highlight.link.href)}" data-link>${escapeHtml(highlight.link.label)}
               <i class="iconify" data-icon="fa-solid:arrow-right"></i></a>`
          : ""
      }
    </div>
    ${renderMedia(highlight.media)}
  </article>`;

const renderGroups = (release) => {
  if (!release.groups.length) return "";
  const count = release.groups.reduce((total, group) => total + group.items.length, 0);
  return `
    <details class="rn-changes"${release.highlights ? "" : " open"}>
      <summary>All changes <span class="rn-changes__count">${count}</span></summary>
      ${release.groups
        .map(
          (group) => `
        <div class="rn-changes__group">
          <h4>${escapeHtml(group.title)}</h4>
          <ul>
            ${group.items
              .map(
                (item) => `<li>${inline(item.text)}${
                  item.issue
                    ? ` <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener">#${item.issue}</a>`
                    : ""
                }</li>`
              )
              .join("")}
          </ul>
        </div>`
        )
        .join("")}
    </details>`;
};

const versionLabel = (release) => (release.version ? `v${release.version}` : "Next");

const renderRelease = (release, index, latest, latestReleased) => {
  const tag = release.upcoming ? "Upcoming" : index === latest ? "Latest" : "";
  const date = release.upcoming ? "Coming soon" : release.date ?? "";
  const github = release.released ? `${REPO}/releases/tag/v${release.version}` : `${REPO}/blob/main/CHANGELOG.md`;
  return `
    <section class="rn-release${index === 0 ? " rn-release--featured" : ""}" id="${versionId(release)}">
      <div class="rn-release__marker" aria-hidden="true"><span></span></div>
      <header class="rn-release__head">
        <div class="rn-release__meta">
          <span class="rn-version">${versionLabel(release)}</span>
          ${tag ? `<span class="rn-badge rn-badge--${tag.toLowerCase()}">${tag}</span>` : ""}
          ${date ? `<time>${escapeHtml(date)}</time>` : ""}
        </div>
        <h2>${escapeHtml(release.title)}</h2>
        ${release.summary ? `<p class="rn-release__summary">${inline(release.summary)}</p>` : ""}
        <a class="rn-link rn-link--muted" href="${github}" target="_blank" rel="noopener">
          ${release.released ? "GitHub release" : "Changelog"} <i class="iconify" data-icon="fa-solid:external-link-alt"></i>
        </a>
      </header>
      ${
        release.highlights
          ? `<div class="rn-highlights">${release.highlights.map(renderHighlight).join("")}</div>`
          : ""
      }
      ${releaseApiChangesHtml(release.version, latestReleased)}
      ${renderGroups(release)}
    </section>`;
};

const versionId = (release) => (release.version ? `v${release.version.replace(/\./g, "-")}` : "unreleased");

/** The list note: "soon", "latest", "19 Dec" in the year of the latest release, "Feb 2022" before it. */
const renderVersionLink = (release, index, latest, latestYear) => {
  const [day, month, year] = (release.date ?? "").split(" ");
  const date = !year ? "" : year === latestYear ? `${day} ${month}` : `${month} ${year}`;
  const note = release.upcoming ? "soon" : index === latest ? "latest" : date;
  return `<a href="#${versionId(release)}" data-version="${versionId(release)}">
      <span class="rn-versions__name">${versionLabel(release)}</span>
      ${note ? `<span class="rn-versions__note">${escapeHtml(note)}</span>` : ""}
    </a>`;
};

/**
 * The version list: a sticky column on wide screens, a sticky bar on narrow
 * ones. It marks the version being read and scrolls to a version below the
 * sticky topbar (and the bar).
 */
const setupVersionNav = (page) => {
  const nav = page.querySelector("#rn-versions");
  const aside = page.querySelector(".rn-aside");
  const sections = Array.from(page.querySelectorAll(".rn-release"));
  const links = Array.from(nav.querySelectorAll("a"));
  if (!sections.length) return;

  const topbar = document.querySelector(".layout-topbar");
  // the breakpoint of the bar layout in _release-notes.scss
  const isBar = () => window.matchMedia("(max-width: 1199px)").matches;
  /** The height the sticky elements cover at the top of the viewport. */
  const covered = () => {
    const topbarStyle = topbar ? getComputedStyle(topbar) : null;
    const topbarHeight =
      topbarStyle && (topbarStyle.position === "sticky" || topbarStyle.position === "fixed") ? topbar.offsetHeight : 0;
    page.style.setProperty("--rn-sticky-top", `${topbarHeight}px`);
    const bar = isBar() ? aside.offsetHeight : 0;
    page.style.setProperty("--rn-bar-height", `${bar}px`);
    return topbarHeight + bar;
  };

  let active = "";
  const markActive = () => {
    if (!page.isConnected) return detach();
    // a version is being read once its top passes the upper third below the sticky bars
    const top = covered();
    const line = top + Math.min(200, (window.innerHeight - top) / 3);
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section;
      else break;
    }
    // the last version is active once the page cannot scroll further
    const root = document.scrollingElement || document.documentElement;
    if (root.scrollTop + window.innerHeight >= root.scrollHeight - 2) current = sections[sections.length - 1];
    if (current.id === active) return;
    active = current.id;
    links.forEach((link) => {
      const on = link.dataset.version === active;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
      // keep the active version visible in the horizontal bar
      if (on && nav.scrollWidth > nav.clientWidth) {
        nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
      }
    });
  };

  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      markActive();
    });
  };
  const detach = () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);

  links.forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const target = page.querySelector(`#${link.dataset.version}`);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - covered() - 16;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      // a shareable link to the version, without a route change
      history.replaceState(history.state, "", `${location.pathname}${location.search}#${link.dataset.version}`);
    })
  );

  markActive();
};

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Release notes");
  }

  async executeScript() {
    const timeline = document.querySelector("#rn-timeline");
    if (!timeline) return;
    let changelog = [];
    try {
      const response = await fetch(appUrl("CHANGELOG.md"));
      if (response.ok) changelog = parseChangelog(await response.text());
    } catch {
      // the highlights still render; the full lists link to GitHub
    }
    const releases = mergeReleases(RELEASE_HIGHLIGHTS, changelog);
    const latest = releases.findIndex((release) => release.released);
    const latestReleased = releases[latest]?.version ?? "";
    timeline.innerHTML = releases
      .map((release, index) => renderRelease(release, index, latest, latestReleased))
      .join("");
    document.querySelector("#rn-versions").innerHTML = releases
      .map((release, index) => renderVersionLink(release, index, latest, releases[latest]?.date?.split(" ")[2]))
      .join("");
    setupVersionNav(document.querySelector(".release-notes"));
  }

  async getHtml() {
    return fetch(appUrl("app/views/ReleaseNotes/ReleaseNotes.html")).then((data) => data.text());
  }
}
