# @anywhere-ui/migrate

A codemod that moves an app to the current [AnywhereUI](https://github.com/adaleks/anywhere-ui)
names. 0.13.0 renamed the events, CSS parts, props and methods that did not follow the
conventions and kept the old names working; 1.0.0 removes them. This command rewrites them in
your own files, for every framework, and lists what needs a hand.

```sh
npx @anywhere-ui/migrate --dry-run   # show the changes
npx @anywhere-ui/migrate             # write them
```

Run it on a clean working tree, so you can review the changes with your version control. It
reads the current folder (or the paths you pass) and skips `node_modules` and build output
(`dist`, `build`, `www`, `.angular`, `.next`, `.nuxt`, `.svelte-kit`, …).

Angular apps can run it through `ng update` instead, which `@anywhere-ui/angular` 0.13.0 and
later list as their migration (for 0.13.0 and again for 1.0.0, so an app on 0.13 gets it too):

```sh
ng update @anywhere-ui/angular
# already updated: run the migration on its own
ng update @anywhere-ui/angular --migrate-only --from=0.12.0 --to=0.13.0
```

## What it changes

| Files | Before | After |
| ----- | ------ | ----- |
| HTML, JavaScript, TypeScript | `addEventListener("rowClick", …)`, `button.getButtonRef()` | `addEventListener("aOnRowClick", …)`, `button.getNativeElement()` |
| HTML attributes | `<any-dropdown is-opened>` | `<any-dropdown visible>` |
| React wrappers, React 19 tags | `<AnyDataTable onRowClick={…}>`, `<any-tree onnodeSelect={…}>` | `onAOnRowClick`, `onaOnNodeSelect` |
| Vue | `@row-click`, `:is-opened` | `@a-on-row-click`, `:visible` |
| Angular templates | `(rowClick)`, `[anyAriaRequired]` | `(aOnRowClick)`, `[required]` |
| Svelte | `onSlideEnd`, `bind:isOpened`, `on:nodeExpand` | `onAOnSlideEnd`, `bind:visible`, `on:aOnNodeToggle` |
| CSS, SCSS, Tailwind classes | `any-button::part(any-button)`, `[&::part(any-ink)]:` | `::part(root)`, `[&::part(ink)]:` |

On an AnywhereUI element (`<any-…>` or a wrapper such as `<AnyDropdown>`) the element names the
component, so every rename applies there. In script code it renames the names that belong to
AnywhereUI alone; a name that may be your own (`show()`, `hide()`, `isOpened`, `focusFirst()`,
`inputFocus()`, `noDataText`, the `accept` / `reject` events) is listed for you to check, and
only in a file that uses a component that had it. `toast.show()` keeps its name.

## What it lists

- Selectors that reached into InputText, InputNumber and InputTextarea (`any-input-text input`):
  their field is in the shadow DOM since 0.13.0, style it through `::part(input)` /
  `::part(textarea)`.
- The theme channels `--*RGBValue` and `--primary-color-h/s/l`, deprecated in 0.13.0 and removed in 1.0.0.
- The `deviceMode` default: 1.0.0 makes it `"auto"`; without a `deviceMode` setting in your files
  it reminds you of `setupConfig({ deviceMode: "desktop" })`.

Each item links to its section of the
[Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration).

## Options

| Option | |
| ------ | - |
| `-n`, `--dry-run` | show the changes without writing them |
| `--check` | like `--dry-run`, and exit with 1 when a file would change (for CI) |
| `--json` | print the changes, reports and notes as JSON |
| `-h`, `--help` / `-v`, `--version` | help and version |

A second run changes nothing. The rules come from the list of deprecated names in the AnywhereUI
repository, one set per release, so the command also migrates an older app after a release that
removed the names.

## API

```js
import { migrateSource } from "@anywhere-ui/migrate";

const { code, changes, reports } = migrateSource(source, "src/app/orders.component.html");
```

`migrateSource()` uses the published rules. `compileRules(releases)` builds the rules from a list in
the shape of `RELEASES` (`src/rules.js`), and `migrateSource(source, file, rules)` applies them
instead.

## License

MIT
