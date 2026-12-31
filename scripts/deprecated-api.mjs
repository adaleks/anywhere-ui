// The deprecated names live with the showcase data (packages/core/src/app/data/deprecated-api.js),
// which lists them on the component pages, the release notes and the migration guide; the audits
// and specs read them from here.
import { findRename, isRemoved, setProblems, setRenames, DEPRECATION_SETS } from "../packages/core/src/app/data/deprecated-api.js";

export * from "../packages/core/src/app/data/deprecated-api.js";

/** The set that deprecates a name and has not removed it yet (`{ set, to }`), or null. */
export const activeRename = (kind, component, name, sets = DEPRECATION_SETS) => {
  const found = findRename(kind, component, name, sets);
  return found && !isRemoved(found.set) ? found : null;
};

/**
 * The deprecation rules of `npm run audit:api` (#419), as `{ rule, where, message }`:
 * - the sets are sound (setProblems(), with the core version: a set whose major is out must be removed);
 * - a `@deprecated` member or event is listed in a set that is not removed yet;
 * - such a listed old name is still there, marked `@deprecated` with its replacement in the text
 *   (it keeps working next to the new name until the major), and a listed old part is still
 *   documented;
 * - a name of a removed set does not come back;
 * - every rename names a member, event or part the component has.
 * `components` are `{ name, props, methods, events, parts }` in the shape of docs.json, `name`
 * the component folder.
 */
export const deprecationProblems = (components, sets = DEPRECATION_SETS, version = "") => {
  const problems = setProblems(sets, version).map((message) => ({ rule: "deprecation-sets", where: "deprecated-api.js", message }));
  const report = (rule, where, message) => problems.push({ rule, where, message });
  const byName = new Map(components.map((component) => [component.name, component]));
  const membersOf = (component) => [...component.props, ...component.methods];
  // the names of a kind on a component: { name, deprecation }
  const namesOf = {
    members: (component) => membersOf(component).map((member) => ({ name: member.name, deprecation: member.deprecation })),
    events: (component) => component.events.map((event) => ({ name: event.event, deprecation: event.deprecation })),
    parts: (component) => component.parts.map((part) => ({ name: part.name })),
  };
  const label = (kind, component, name) => (kind === "parts" ? `${component}::${name}` : `${component}.${name}`);

  for (const component of components) {
    for (const kind of ["members", "events", "parts"]) {
      for (const { name, deprecation } of namesOf[kind](component)) {
        const found = findRename(kind, component.name, name, sets);
        if (found && isRemoved(found.set)) {
          const verb = kind === "events" ? "emit" : "use";
          report("removed", label(kind, component.name, name), `removed in ${found.set.removedIn} (#${found.set.removalIssue}): ${verb} ${found.to}`);
        } else if (deprecation !== undefined && !found) {
          report(
            "deprecated",
            label(kind, component.name, name),
            "@deprecated, but no deprecation set lists it: add the rename to the set of the minor that deprecates it (src/app/data/deprecated-api.js)"
          );
        }
      }
    }
  }

  for (const set of sets) {
    for (const kind of ["members", "events", "parts"]) {
      for (const [folder, renames] of Object.entries(setRenames(set, kind))) {
        const component = byName.get(folder);
        const names = component ? namesOf[kind](component) : [];
        for (const [from, to] of Object.entries(renames)) {
          const where = label(kind, folder, from);
          if (!names.some((entry) => entry.name === to)) {
            report("rename-target", where, `the ${set.deprecatedIn} set renames it to ${to}, which the component does not have`);
          }
          if (isRemoved(set)) continue;
          // until the major the old name keeps working next to the new one
          const old = names.find((entry) => entry.name === from);
          if (!old) {
            report("deprecated", where, `deprecated in ${set.deprecatedIn}, so it keeps working until ${set.removedIn}: keep it next to ${to}`);
          } else if (kind !== "parts" && old.deprecation === undefined) {
            report("deprecated", where, `deprecated in ${set.deprecatedIn}: mark it @deprecated (use ${to})`);
          } else if (kind !== "parts" && !old.deprecation.includes(to)) {
            report("deprecated", where, `the @deprecated text must name the replacement, ${to}`);
          }
        }
      }
    }
  }
  return problems;
};
