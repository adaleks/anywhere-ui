// The tables of the "Migrating to 1.0" guide (/migration, #384), rendered from
// data/migration.js, which reads the deprecated names from data/deprecated-api.js.

import { componentRoute } from "./data/changes.js";
import { COMPONENTS } from "./data/components-meta.js";
import { EVENT_SYNTAX, MEMBER_METHODS, RENAME_KINDS, migrationRenames } from "./data/migration.js";
import { appUrl } from "./navigation.js";

const ISSUES = "https://github.com/adaleks/anywhere-ui/issues";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

/** `code` spans for `backticks`, everything else escaped. */
const inline = (value) => escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");

/** The showcase name of a component folder ("data-table" → "DataTable"). */
export const componentName = (component) =>
  COMPONENTS.find((meta) => meta.path === componentRoute(component))?.name ?? component;

/** A name as the guide writes it: an event in the chosen syntax, a part in `::part()`, a method with `()`. */
export const formatName = (kind, name, syntax = "html") => {
  if (kind === "events") return (EVENT_SYNTAX.find((entry) => entry.id === syntax) ?? EVENT_SYNTAX[0]).format(name);
  if (kind === "parts") return `::part(${name})`;
  return MEMBER_METHODS.has(name) ? `${name}()` : name;
};

/** The rename table of a kind; the component cell spans its rows. */
export const migrationTableHtml = (kind, syntax = "html") => {
  const rows = migrationRenames(kind);
  const { title, issue } = RENAME_KINDS.find((candidate) => candidate.id === kind);
  const components = [...new Set(rows.map((row) => row.component))];
  const body = components
    .map((component) => {
      const own = rows.filter((row) => row.component === component);
      return own
        .map(
          (row, index) => `
        <tr data-rename="${escapeHtml(`${component}.${row.from}`)}">${
          index === 0
            ? `
          <th scope="rowgroup" rowspan="${own.length}"><a href="${appUrl(componentRoute(component))}" data-link>${escapeHtml(componentName(component))}</a></th>`
            : ""
        }
          <td><code class="migration-old">${escapeHtml(formatName(kind, row.from, syntax))}</code></td>
          <td><code>${escapeHtml(formatName(kind, row.to, syntax))}</code></td>
          <td>${inline(row.note)}</td>
        </tr>`
        )
        .join("");
    })
    .join("");
  return `
    <div class="framework-table migration-table">
      <table>
        <caption>${escapeHtml(title)}: ${rows.length} ${rows.length === 1 ? "rename" : "renames"} in ${components.length} ${
          components.length === 1 ? "component" : "components"
        } (<a href="${ISSUES}/${issue}" target="_blank" rel="noopener">#${issue}</a>)</caption>
        <thead>
          <tr><th scope="col">Component</th><th scope="col">Old name (0.12)</th><th scope="col">Use instead</th><th scope="col">Notes</th></tr>
        </thead>
        <tbody>${body}
        </tbody>
      </table>
    </div>`;
};

/** One event rename in every framework's syntax, for the Frameworks section. */
export const frameworkTableHtml = (from = "rowClick", to = "aOnRowClick") => `
    <div class="framework-table migration-table">
      <table>
        <thead>
          <tr><th scope="col">Framework</th><th scope="col">0.12</th><th scope="col">0.13 and 1.0</th></tr>
        </thead>
        <tbody>${EVENT_SYNTAX.map(
          (syntax) => `
          <tr data-syntax="${syntax.id}">
            <th scope="row">${escapeHtml(syntax.label)}</th>
            <td><code class="migration-old">${escapeHtml((syntax.usage ?? syntax.format)(from))}</code></td>
            <td><code>${escapeHtml((syntax.usage ?? syntax.format)(to))}</code></td>
          </tr>`
        ).join("")}
        </tbody>
      </table>
    </div>`;

/** Fills the `[data-migration-table]` and `[data-migration-frameworks]` placeholders under `root`. */
export const renderMigrationTables = (root, syntax = "html") => {
  root.querySelectorAll("[data-migration-table]").forEach((slot) => {
    const kind = slot.dataset.migrationTable;
    slot.innerHTML = migrationTableHtml(kind, kind === "events" ? syntax : "html");
  });
  root.querySelectorAll("[data-migration-frameworks]").forEach((slot) => {
    slot.innerHTML = frameworkTableHtml();
  });
};
