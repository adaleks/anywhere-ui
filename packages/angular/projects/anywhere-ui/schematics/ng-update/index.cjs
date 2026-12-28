"use strict";
// `ng update @anywhere-ui/angular` (#410): runs the @anywhere-ui/migrate codemod over the
// workspace, as `npx @anywhere-ui/migrate` does, through the schematic tree so Angular shows
// and applies the changes. Listed in ../migration.json, which package.json names as its
// "ng-update" migrations; Angular runs it when an update crosses its version.

/** The migration: rewrites the deprecated names and logs what needs a hand. */
exports.migrate = () => async (tree, context) => {
  // the codemod is an ES module; schematics are loaded with require()
  const { GUIDE, IGNORED_DIRECTORIES, isSupportedFile, migrateSource, setsDeviceMode } = await import(
    "@anywhere-ui/migrate"
  );
  let renamed = 0;
  let changedFiles = 0;
  let deviceModeSet = false;
  let usesAnywhereUI = false;

  const visit = (dir) => {
    for (const name of dir.subfiles) {
      const path = `${dir.path === "/" ? "" : dir.path}/${name}`;
      if (!isSupportedFile(path)) continue;
      const source = dir.file(name).content.toString("utf8");
      if (/@anywhere-ui\/|<any-|<Any[A-Z]/.test(source)) usesAnywhereUI = true;
      if (setsDeviceMode(source)) deviceModeSet = true;
      const result = migrateSource(source, path.slice(1));
      if (result.code !== source) {
        tree.overwrite(path, result.code);
        renamed += result.changes.length;
        changedFiles++;
      }
      for (const report of result.reports) {
        context.logger.warn(`${report.file}:${report.line}:${report.column} ${report.message}\n  ${report.guide}`);
      }
    }
    for (const name of dir.subdirs) {
      if (!IGNORED_DIRECTORIES.has(name)) visit(dir.dir(name));
    }
  };
  visit(tree.getDir("/"));

  context.logger.info(
    renamed
      ? `AnywhereUI: renamed ${renamed} deprecated ${renamed === 1 ? "name" : "names"} in ${changedFiles} ${changedFiles === 1 ? "file" : "files"}.`
      : "AnywhereUI: no deprecated names to rename."
  );
  if (usesAnywhereUI && !deviceModeSet) {
    context.logger.info(
      `AnywhereUI 1.0.0 makes deviceMode "auto" the default. Call setupConfig({ deviceMode: "desktop" }) to keep the desktop presentation (${GUIDE}#device-mode).`
    );
  }
};
