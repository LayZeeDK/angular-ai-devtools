---
id: T004
title: Prove the panel is unchanged: forty surfaces, ten written routes, the same budget
wave: 4
status: pending
deps: [T001, T002, T003]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m078-ds-story-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-readers.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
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
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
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
  - research/raw/m077-story-explain-inputs.json
---

# T004 — Prove the panel is unchanged: forty surfaces, ten written routes, the same budget

## Context

SC5 is that what a person sees at the panel is unchanged by this milestone (INTENT SC5, C6). The
pins that hold it: `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES`
with 40 names and the same table writes out ten `path: '` literals (`:114-140`, pinned by
`scripts/panel-copy.test.mjs:987-988`); `apps/angular-ai-devtools/project.json:89-100` sets the
`build-extension` initial budget at 520kb warning and 1mb error and
`scripts/panel-bundle-budget.test.mjs:81`, `:103` and `:110-134` hold `EXPECTED_INITIAL_BUDGET`,
`PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` naming M077 with a cumulative
68.41 kB move and a 603.85 kB ceiling; `apps/angular-ai-devtools/src/main.ts` boots `app.ts` and
`apps/angular-ai-devtools/src/app/app.html:1` mounts `<app-panel-shell></app-panel-shell>`.

T001 published the baseline this suite holds the tree to in `research/raw/m078-ds-story-inputs.json`:
the sha256 of the five design-system declarations — the shell, answer block, confirm dialog, toast
outlet and tooltip directive — and of the eight pin suites named there (the shell, answer-block,
confirm, toast, tooltip, harness, token and copy/surface suites), beside the measured 40 surfaces,
10 written routes and four budget constants. The stories T002 landed live under
`apps/angular-ai-devtools/src/ds/` and the Storybook configuration T003 landed lives outside the
panel; neither is imported by the panel entry, so the initial bundle is not touched. The pure
readers this suite imports are `scripts/ds-story-readers.mjs`. The DevTools panel is not driven and
nothing in this task claims it (INTENT C5, N9).

## Approach

- Write `scripts/ds-panel-unchanged.test.mjs` as a `node:test` suite reading the committed texts of
  `apps/angular-ai-devtools/src/app/app.routes.ts`, `scripts/panel-bundle-budget.test.mjs`,
  `apps/angular-ai-devtools/src/main.ts`, `apps/angular-ai-devtools/src/app/app.ts`,
  `apps/angular-ai-devtools/src/app/app.html` and `research/raw/m078-ds-story-inputs.json` through
  the pure reader `readPanelPins` of `scripts/ds-story-readers.mjs`.
- Hold the surface and route counts from the tree's own declarations rather than typed numbers: the
  `PANEL_SURFACES` names in order and the written `path: '` literals in order are parsed from
  `app.routes.ts`, the suite asserts the count equals 40 surfaces and 10 written routes, and the
  count it read is reported in its diagnostic so a pass on an emptied list cannot be mistaken for
  agreement.
- Hold the budget unmoved: parse `EXPECTED_INITIAL_BUDGET` (520kb warning, 1mb error),
  `PRE_MILESTONE_INITIAL_KB` (535.44) and `MILESTONE_BUDGET_MOVE` (milestone M077, `costKb` 68.41
  and the 603.85 kB ceiling the sum computes) from `scripts/panel-bundle-budget.test.mjs`'s own
  constants and assert each is exactly the M077 value; the suite reads no build output and runs no
  build.
- Hold the design system and its pin suites byte-for-byte: hash the five declaration files and the
  eight pin suites from `research/raw/m078-ds-story-inputs.json` and assert each file's sha256 at
  this head equals the baseline recorded; a file whose hash moved reddens naming the file, its
  current sha256 and the recorded one, so a changed rendered value or a suite edited to pass is
  named rather than silently accepted.
- Hold the entry free of stories: assert `main.ts`, `app.ts` and `app.html` name no `.stories`
  import, that `app.html` mounts `<app-panel-shell></app-panel-shell>` exactly once, and that the
  entry carries the boot of `app.ts` through `bootstrapApplication`; a story imported from the
  panel entry reddens naming the file and the import it added.
- Prove the SC5 mutants through in-memory copies handed to the same readers, each reddening naming
  what it moved: adding one surface name to `PANEL_SURFACES` and one `path: '` literal to the route
  table; moving `costKb` by 0.01 kB or widening `maximumWarning`; changing a rendered value inside
  one design-system declaration; editing one assertion line of one pin suite; and adding an import
  of a story file to the panel entry. Each pin is asserted green on the untouched tree first, so a
  pin that was never green cannot be credited with catching anything.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no panel source, no route, no budget constant, no pin suite and no record; no record is
  re-derived in this task and nothing is installed.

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

- SC5

## Acceptance criteria

1. `scripts/ds-panel-unchanged.test.mjs` reads the panel pins through
   `scripts/ds-story-readers.mjs` and asserts them green on the untouched tree first: 40 names in
   `PANEL_SURFACES`, 10 written `path: '` literals, `EXPECTED_INITIAL_BUDGET` 520kb warning and
   1mb error, `PRE_MILESTONE_INITIAL_KB` 535.44, `MILESTONE_BUDGET_MOVE` naming M077 with `costKb`
   68.41 and a 603.85 kB ceiling, and `<app-panel-shell></app-panel-shell>` mounted once in
   `app.html`; each count and constant is read from the tree and reported in the diagnostic.
2. SC5 is held including E17: a mutant adding one surface name to `PANEL_SURFACES` reddens naming
   the count it read against 40; a mutant adding one written `path: '` literal reddens naming the
   count it read against 10; a mutant moving `costKb` by 0.01 kB, moving the baseline or widening
   `maximumWarning` reddens naming the byte, the ceiling or the budget it moved.
3. SC5 is held including E18: the five design-system declarations and the eight pin suites still
   hash to the sha256 `research/raw/m078-ds-story-inputs.json` recorded — the shell, answer block,
   confirm dialog, toast outlet, tooltip directive, harness, token and copy/surface suites — so the
   suites that hold what the design system renders pass unmodified and its rendered output is
   unchanged; a mutant changing a rendered value in one declaration and a mutant editing one
   assertion line of one pin suite each redden naming the file, its sha256 and the baseline it no
   longer matches.
4. The panel entry imports no story file: `apps/angular-ai-devtools/src/main.ts`, `app.ts` and
   `app.html` name no `.stories` import or reference, and a mutant adding an import of a story file
   to the entry reddens naming the file and the import it added.
5. Every pin the suite holds is a reading over committed text through the shared pure readers; the
   suite refuses an empty or comment-only text as a search space by name, writes nothing into any
   input, and proves the real files it read byte-identical by sha256 at the end; no build, browser,
   Storybook server or DevTools-panel drive is invoked or claimed.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/ds-panel-unchanged.test.mjs` appended after its last block in this same task, moving no
   cited line above it; no panel source, route, budget constant, pin suite or record is changed.
7. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records the surface and route counts read, the four budget constants, the thirteen sha256
   readings, and every mutant that reddened naming the value, count, byte or import it moved.

## Verify

```bash
node --test scripts/ds-panel-unchanged.test.mjs && npm run check && npx prettier --check scripts/ds-panel-unchanged.test.mjs research/raw/m078-ds-story-inputs.json scripts/ds-story-readers.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the surface and written-route counts read from the route table, the four budget constants, the thirteen sha256 readings against the baseline, the entry readings, and every mutant that reddened naming the value, count, byte or import it moved.
- 2026-12-16: task reset to pending — plan-files: declare research/raw/m077-story-explain-inputs.json written by scripts/story-explain-inputs.test.mjs
