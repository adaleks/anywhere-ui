---
name: add-demo
description: Add a new feature section (demo + code tabs + docs) to an existing AnywhereUI component's showcase page, and keep PT, examples playground and tests in step. Use when the user wants to document or showcase a feature of an existing component, or after adding a prop/event to one.
argument-hint: <component> <feature>
---

# Add a feature section to an existing component

Arguments: `$ARGUMENTS` → component (kebab name, e.g. `dropdown`) and the feature/section to add.

1. **Locate the pieces** for `<name>`:
   - demo: `packages/core/src/components/app-showcase/pages/<name>/<name>-demo/<name>-demo.tsx`
     (some older pages use several demo components — follow what the page already does);
   - view: `packages/core/src/app/views/<Pascal>/<Pascal>.js` (`this.appDoc.docs = [...]`);
   - component source + `test/` for the feature itself.
2. **If the feature needs new API**, add it to the component first: JSDoc on the prop/event, disabled
   path respected, spec test + e2e test, then `npm run build.core` so docs/proxies regenerate.
3. **Add the section**:
   - new `{ id, label, component }` entry in the view's `docs` array — Basic stays first;
   - in the demo component, a branch for the new `textId` returning `{ basic, html, javascript }`:
     `basic` minimal tag, `html` full wrapper with real attributes (never identical to `basic`),
     `javascript` executable with real data, lookup and event/API calls (no `...`);
   - render `app-docsectiontext` with a title and non-empty description, real content (labels,
     options, values), a visible state/event output line, centered 18rem form controls;
   - validation demos show a label/value and helper text, not an empty shell.
4. **Keep the satellites in step** when the API changed: `PT_DEMOS`/`pass-through-sections.js` for new
   parts, the playground option in `packages/examples/shared/sections.js`, the Svelte wrapper prop,
   then `npm run sync:examples`.
5. **Verify**: `npm run audit:showcase`, `npm run audit:demo-code`, plus `audit:examples`/`audit:pt`/
   `audit:svelte` when the API changed, `npm test`, and the component's e2e
   (`npx playwright test src/components/<name>` from `packages/core` with the dev server running).
   Look at the section in light + dark and at 375px.

Leave changes uncommitted and summarise; ask before `/ship`.
