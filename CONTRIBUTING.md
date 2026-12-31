# Contributing to AnywhereUI

Thank you for your interest in contributing to our project! We welcome contributions from the community and appreciate your help in making our project better.

## Getting Started

To get started with contributing, please follow these steps:

1. Fork the repository and clone it to your local machine.
2. Install the necessary dependencies.
3. Create a new branch for your changes.
4. Make your changes and commit them with descriptive commit messages.
5. Push your changes to your forked repository.
6. Submit a pull request to the main repository.

## Versioning and the public API

From 1.0.0 the public API follows semantic versioning; the root README's
[Versioning](README.md#versioning) section lists what it covers. For a pull request this means:

- **Additions** (a new component, prop, event, method, part, Pass Through section, token or
  option) go into the next minor release. Document them with JSDoc (it becomes the API tables) and
  add an entry to `packages/core/src/app/data/changes.js` so the component page shows it.
- **Bug fixes** that keep the public API go into a patch release.
- **No breaking change in a minor or patch release:** do not rename or remove a public name,
  change a default value or the shape of an event `detail`, or raise the minimum Node or framework
  version. Open an issue for the next major release instead.
- **Renaming something** in a minor release is a deprecation: add the new name, keep the old one
  working next to it (a member forwards to the new one, an event is emitted under both names, a part
  is rendered under both), mark the old one `@deprecated` with the replacement, list the rename in
  the set of that minor in `packages/core/src/app/data/deprecated-api.js` (add the set,
  `{ deprecatedIn: "1.2.0", removedIn: "2.0.0", issues: { … }, members: { … } }`, when the minor
  has none yet) and run `npm run build:migrate-rules`, so the release notes, the component page,
  the migration guide ("Deprecated since 1.0") and `npx @anywhere-ui/migrate` pick it up. Add the
  old name to a codemod fixture (`packages/migrate/test/fixtures`) and, for the first rename of a
  minor, a migration for it in `packages/angular/projects/anywhere-ui/schematics/migration.json`.
  The next major release removes the old name and adds `removalIssue` to the set, which lists the
  removal as a breaking change.
- `npm run audit:api` checks the naming conventions, that every `@deprecated` name is listed in a
  set and keeps working until its major, and that a removed name does not come back; the
  release notes and the changelog are generated from the issues of the release's milestone, so give
  every user-visible change an issue, and refresh the `## [Unreleased]` section of `CHANGELOG.md`
  in the pull request (`GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased -- --closes <issue>`):
  the "Changelog lists the next release" check fails when it is stale.

## Issue Tracker

If you find any issues or have any feature requests, please report them in our [issue tracker](https://github.com/adaleks/anywhere-ui/issues). Make sure to search for existing issues before creating a new one.

## Contact

If you have any questions or need further assistance, feel free to reach out to us at [gjovanovic.st@gmail.com](mailto:gjovanovic.st@gmail.com).

We appreciate your contributions and look forward to your pull requests!

Happy coding!
