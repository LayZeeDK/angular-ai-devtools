---
id: T003
title: Author the Storybook application configuration and its single dependency pin
wave: 3
status: pending
deps: [T001, T002]
agent: null
base: null
worktree: null
task_branch: null
files:
  - .storybook/main.ts
  - .storybook/preview.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - package-lock.json
  - package.json
  - packages/ai-devtools-companion/test/facade.test.mjs
  - research/raw/m067-field-binder.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/docs-correction.test.mjs
  - scripts/ds-story-readers.mjs
  - scripts/ds-storybook-app.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/error-boundary-measure.test.mjs
  - scripts/facade-dev-build.test.mjs
  - scripts/field-binder-record.test.mjs
  - scripts/field-binder.test.mjs
  - scripts/field-state-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/held-out-nested-run.test.mjs
  - scripts/legacy-diagnostic-capture.test.mjs
  - scripts/linked-state-capture.test.mjs
  - scripts/lint-observability.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/navigation-measure.test.mjs
  - scripts/ng-context-dev-build.test.mjs
  - scripts/npm-test-guard.test.mjs
  - scripts/onpush-metadata-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-typecheck-scope.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/performance-measure.test.mjs
  - scripts/recording-consistency.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/render-phase-capture.test.mjs
  - scripts/render-phase-measure.test.mjs
  - scripts/resource-graph-capture.test.mjs
  - scripts/router-config-capture.test.mjs
  - scripts/router-diagnostic-capture.test.mjs
  - scripts/sanitizer-bypass.test.mjs
  - scripts/sidecar-deps-bridge.test.mjs
  - scripts/stability-measure.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - tests/held-out/fixture-rebuild-idempotent.test.mjs
  - scripts/ds-story-variants.test.mjs
  - research/raw/m077-story-explain-inputs.json
---

# T003 — Author the Storybook application configuration and its single dependency pin

## Context

No Storybook package, configuration or `.stories.*` file exists at this head (INTENT C1): `grep -ic
storybook package.json package-lock.json` prints `package.json:0` and `package-lock.json:0`,
the node_modules Storybook scope is absent and no `.storybook` directory exists. The Storybook
application is authored here as configuration plus one pinned dependency, never a running server
(INTENT C3, SC4). The registry answers C3 measured are @storybook/angular 11.0.6 and storybook
11.0.6, whose peer ranges admit the workspace's @angular/core ~22.1.0 and typescript 6.0.3; the
required peers @angular-devkit/build-angular, @angular-devkit/architect and
@angular/platform-browser-dynamic are absent and zone.js, @angular/cli and @angular/animations are
optional peers this workspace deliberately does not carry. Nothing is installed by this milestone:
the pin is one text edit made identically in `package.json` and `package-lock.json` together (the
M072 precedent of `e52a35e0`, which added @angular/cdk to both manifests in one landing), and no
fabricated `resolved` or `integrity` hash is written for a package no install fetched.

`scripts/panel-confirm-gate.test.mjs` pins `package.json`'s `dependencies` to the exact nine-name
set with @angular/cdk as the only addition, so the Storybook package entry goes in
`devDependencies`, not `dependencies`. `package-lock.json` is `lockfileVersion` 3 and carries the
root manifest under `packages[""]`. The test chain SC3 reads is `package.json`'s `scripts.test` —
`node --experimental-strip-types --test "scripts/**/*.test.mjs" "extension/**/*.test.mjs"
"src/**/*.test.ts" "src/**/*.spec.ts"`, `scripts/run-user-scope-tests.mjs`, `test:skills` over
`.commandcode/skills/**/*.test.mjs`, `test:app` through the `test` target of
`apps/angular-ai-devtools/project.json:127-138` (include `**/*.spec.ts`, exclude
`**/*.node.test.ts`) and `test:held-out` over `tests/held-out/**/*.test.mjs` — and `.stories.ts`
matches none of those globs. The extension build is `apps/angular-ai-devtools/project.json:52-102`
(`build-extension`); the Storybook configuration must be reachable from neither it nor the chain
(INTENT SC3, SC4, N7). The design system's token stylesheet is
`apps/angular-ai-devtools/src/styles.css` (301 lines, M069), the one stylesheet the configuration
names (INTENT C2, E14).

`scripts/field-binder-record.test.mjs` derives `package.json`'s declared package count (31 at this
head: 9 runtime and 22 dev) into `research/raw/m067-field-binder.json`; the one devDependency added
here moves that count to 32, so this task re-derives that record under `M067_CAPTURE=1`. The five
story files and the one declaration were landed by T002 under `apps/angular-ai-devtools/src/ds/`,
and the pure readers this suite imports are `scripts/ds-story-readers.mjs`. The DevTools panel is
not driven and no Storybook server, manager page or preview iframe is started, opened, served or
driven here (INTENT C5, N9).

## Approach

- Land the one Storybook configuration pair at the repository root. `.storybook/main.ts` declares
  exactly one `stories` array carrying exactly one glob, whose story files resolve to
  `apps/angular-ai-devtools/src/ds/*.stories.ts` from the `.storybook` directory, which resolves
  under the shipped tree to exactly the five DS story files T002 landed and to no other file, and
  names no second glob, no panel surface, no demo and no M080 showcase story. It is
  plain TypeScript reading no file and importing no package this workspace does not install.
  `.storybook/preview.ts` names the design system's own token stylesheet
  `apps/angular-ai-devtools/src/styles.css` as the one stylesheet the Storybook loads (one relative
  import from the `.storybook` directory resolving to that path) and names no second or unknown
  stylesheet.
- Add the single dependency pin in both manifests together: `"@storybook/angular": "11.0.6"` in
  `package.json`'s `devDependencies` (sorted after @schematics/angular, before @swc/helpers) and
  the identical entry in `package-lock.json`'s `packages[""].devDependencies` at the same position,
  with the matching locked entry `packages["node_modules/@storybook/angular"]` carrying
  `"version": "11.0.6"`. No `dependencies` block gains a member, no @storybook/* second package
  entry, no @angular/material or @angular/aria entry and no `resolved` or `integrity` hash for
  a package no install fetched is written.
- Write `scripts/ds-storybook-app.test.mjs` as a `node:test` suite importing the pure readers of
  `scripts/ds-story-readers.mjs` and reading the committed texts of `.storybook/main.ts`,
  `.storybook/preview.ts`, `package.json`, `package-lock.json`,
  `apps/angular-ai-devtools/project.json` and the tree's file list.
  For SC3 it enumerates the `test` chain stage by stage through `readTestChain`, resolves every
  `npm run <stage>` it calls and the panel test target's include and exclude, and proves no stage
  runs a Storybook test runner — no `test-storybook` stage, no `storybook test` call, no
  @storybook/addon-vitest and no @storybook/test-runner stage — and that applying every chain
  glob to the tree's committed files matches no `.stories.*` file, with the stages and globs it
  examined printed rather than a vacuous pass. For SC4 it reads the one story glob from the
  configuration text, applies it to the shipped tree and requires the matches to be exactly the five
  DS story files T002's declaration names and no others; reads the stylesheet the configuration
  names and requires it to be `apps/angular-ai-devtools/src/styles.css`; reads the dependency pin
  from both manifests with `readDependencyPin` and requires the three values to agree on `11.0.6`
  (both or neither); refuses a second `.storybook` directory or a second story glob list anywhere in
  the tree; and proves the Storybook project is outside `build-extension` (no build-extension option
  names `.storybook` or `.stories`) and outside `npm test` (no chain stage names Storybook).
- Prove every mutant the intent names for SC3 and SC4 through in-memory copies handed to the same
  readers, each reddening naming what it moved: a `test-storybook` stage appended to the `test`
  script, a `storybook test` stage and an @storybook/addon-vitest stage; a story file named
  `*.spec.ts` under the panel app so the `test:app` glob `**/*.spec.ts` matches it, and one under
  `src/` so the chain's `src/**/*.spec.ts` matches it; a story glob pointed at a directory holding
  no stories, an empty story list and a configuration the suite cannot find (refused naming the
  missing path); a second glob covering a panel surface's showcase stories; a stylesheet the design
  system does not ship; and one pin file edited without the other.
- Re-derive `research/raw/m067-field-binder.json` through its own armed writer
  `M067_CAPTURE=1 node --test scripts/field-binder-record.test.mjs`, because `package.json`'s
  declared package count moves 31 to 32; a second armed run moves no byte and the unarmed run is
  green with the record now stating 32 packages of which 1 is @angular/material or @angular/cdk.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no panel source, no route, no surface, no story file T002 landed and no extension file; do
  not edit `scripts/panel-bundle-budget.test.mjs`, `scripts/story-explain-inputs.test.mjs` or
  `scripts/story-gap-inputs.test.mjs`; start no server and install nothing.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

`scripts/ds-story-readers.mjs` exports pure synchronous readers over the text and objects they are
handed; they read no file, write nothing into any input, and answer deep-equal on a second call:

- `readDsInventory(declarationText)` -> `{ rows }`: one row per `DS_COMPONENTS` entry in the
  declaration's own order, each `{ component, selector, source, story }` verbatim as the declaration
  carries it; an empty or rowless declaration is refused naming the emptiness.
- `readStory(storyText)` -> `{ importSpecifier, importName, storyPath, args, variants }`: the one
  relative import of the shipped component (`importSpecifier`, `importName`), the row's declared
  story path where it is carried, the default export's `args` object verbatim (`args`, keys in
  declaration order), and one row per named story export beside the default export in the file's own
  declaration order, each `{ name, args, override }` where `args` is the meta args it inherits and
  `override` is the arg it declares itself verbatim (`null` where the export declares no own args);
  a file with no named story export is refused naming zero variants.
- `readStorybookConfig(mainText, previewText)` -> `{ stories, stylesheets }`: the one story glob list
  read from the configuration text (`stories`, in declaration order) and every stylesheet path the
  configuration names (`stylesheets`, as the configuration spells them).
- `readTestChain(packageJsonText, panelProjectText)` -> `{ stages, globs, storybookStages }`: every
  stage of the `test` script and the scripts it calls, in order (`stages`); every test glob the
  chain reads (`globs`, including the panel test target's `include`); and any stage command naming a
  Storybook test runner (`storybookStages`).
- `readDependencyPin(packageJsonText, packageLockText, packageName)` -> `{ packageJsonRange,
  lockRootRange, lockedVersion }`: the range `package.json` declares for the package, the range the
  lock's root manifest declares, and the locked `node_modules/<packageName>` version; each `null`
  where absent, so both-or-neither is a comparison of the three.
- `readPanelPins(routesText, budgetText, entryMainText, entryHtmlText)` -> `{ panelSurfaces,
  writtenRoutes, budget, entryImportsStory }`: the names of `PANEL_SURFACES` in order, the written
  `path: '` literals in order, the four budget constants, and whether the panel entry imports a
  story file.

The declaration `DS_COMPONENTS` and each story file are plain TypeScript under
`apps/angular-ai-devtools/src/ds/` that imports only workspace packages.

## Intent coverage

- SC3
- SC4

## Acceptance criteria

1. `.storybook/main.ts` is the one Storybook configuration and carries exactly one story glob list —
   one glob, `../apps/angular-ai-devtools/src/ds/*.stories.ts`, stated as a reading over the
   configuration text — and `.storybook/preview.ts` names `apps/angular-ai-devtools/src/styles.css`
   as the one stylesheet the Storybook loads; no second `.storybook` directory and no second story
   glob list exists in the tree, and a configuration the suite cannot find is refused naming the
   missing path.
2. SC3 is held by `scripts/ds-storybook-app.test.mjs` including E11 and E12: the suite reads
   `package.json`'s `scripts.test` and every script stage it calls and the panel app's own `test`
   target options, and proves no stage runs a Storybook test runner — no `test-storybook`, no
   `storybook test`, no @storybook/addon-vitest and no @storybook/test-runner — and that no
   story file is matched by any glob the chain reads, the `.stories.` suffix being matched by none
   of them, printed as a reading over the chain's own stages and glob list; a mutant wiring a
   Storybook test stage into the `test` script and a mutant naming a story file `*.spec.ts` under
   the panel app or under `src/` each redden naming the stage or the glob it added.
3. SC4 is held by the same suite including E13, E14 and E15: the story glob list read from the
   configuration text resolves under the shipped tree to exactly the five DS story files and no
   others (a glob resolving to zero files, an empty story list or a glob aimed at a directory
   holding no stories reddens naming the glob; a second glob covering panel surface showcase
   stories reddens naming the glob and the file it pulled in); the configuration names
   `apps/angular-ai-devtools/src/styles.css` and no unknown or second stylesheet; the dependency pin
   @storybook/angular at `11.0.6` appears identically in `package.json` and `package-lock.json`
   (both or neither, in `devDependencies` with the locked entry at `11.0.6`) and editing one pin
   file without the other reddens naming the file pair; and the Storybook project is reachable from
   neither `build-extension` nor `npm test`.
4. The rejected edge E16 is dismissed as concurrency and the suite says so: the configuration, the
   manifests and the story files are read synchronously as static committed text, no Storybook
   server is started, no port is opened and no watcher runs, and no assertion or test title claims
   a server, a browser or a rendered story.
5. `research/raw/m067-field-binder.json` is re-derived at this head by its armed writer
   `M067_CAPTURE=1 node --test scripts/field-binder-record.test.mjs` with a second armed run moving
   no byte, its package count moved 31 to 32 and its control-library count still 1, and the unarmed
   run is green; no record is hand-edited.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/ds-storybook-app.test.mjs` appended after its last block in this same task, moving no
   cited line above it; no panel source, route, surface, story file or extension file is changed and
   nothing is installed.
7. The Verify runs the armed fixture re-capture and the unarmed fixture and Storybook suites, `npm
   run check` and `npx prettier --check` on every touched file; the Log records the pin pair, the
   story glob and its five resolved files, the stylesheet, the chain stages and globs examined, the
   fixture record's before and after bytes and sha256, and every mutant that reddened naming what it
   moved.

## Verify

```bash
M067_CAPTURE=1 node --test scripts/field-binder-record.test.mjs && node --test scripts/ds-storybook-app.test.mjs scripts/field-binder-record.test.mjs && npm run check && npx prettier --check .storybook/main.ts .storybook/preview.ts package.json package-lock.json scripts/ds-story-readers.mjs scripts/ds-storybook-app.test.mjs scripts/field-binder-record.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the dependency pin pair in both manifests, the one story glob and the five story files it resolves to, the token stylesheet, the chain stages and globs examined, the fixture record's before and after bytes and sha256, the re-arm idempotence, and every mutant that reddened naming what it moved.
- 2026-12-16: task reset to pending — plan-files closure names scripts/ds-story-variants.test.mjs via package-lock.json; declare it in files
- 2026-12-16: task reset to pending — plan-files closure names research/raw/m077-story-explain-inputs.json via scripts/story-explain-inputs.test.mjs and scripts/ds-story-inputs.test.mjs; declare it in files
