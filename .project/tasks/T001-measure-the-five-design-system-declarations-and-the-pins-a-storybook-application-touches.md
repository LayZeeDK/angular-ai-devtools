---
id: T001
title: Measure the five design-system declarations and the pins a Storybook application touches
wave: 1
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m078-ds-story-inputs.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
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
  - scripts/recordings.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T001 — Measure the five design-system declarations and the pins a Storybook application touches

## Context

The design system at this head is five shipped declarations and one stylesheet (INTENT C2), measured
by `grep -rn "selector:" apps/angular-ai-devtools/src --include=*.ts | grep -v spec`:
`PanelShellComponent` (`app-panel-shell`) at `apps/angular-ai-devtools/src/app/panel-shell.component.ts:18`
and `:46`, `AnswerBlockComponent` (`app-answer`) at `answer-block.component.ts:49` and `:55`,
`PanelToastOutletComponent` (`app-panel-toast`) at `panel-toast.service.ts:74` and `:98`,
`PanelConfirmDialogComponent` (`app-panel-confirm-dialog`) at `panel-confirm-dialog.component.ts:6`
and `:46`, and `PanelTooltipDirective` (`[appPanelTooltip]`) at `panel-tooltip.ts:37` and `:46`. The
token layer is `apps/angular-ai-devtools/src/styles.css` (301 lines, M069), read as text by
`scripts/ds-tokens.test.mjs` and rendered by `scripts/token-baseline.test.mjs`. No sixth declaration
belongs to the design system: the panel's own components, the demo, the page picker, the chat entry
and any @angular/material or @angular/aria member are outside it (INTENT C2, N1).

No Storybook of any kind exists at this head (INTENT C1): `grep -ic storybook package.json
package-lock.json` prints `package.json:0` and `package-lock.json:0`, no `.storybook` directory
exists at the root, under `apps/` or under `spikes/`, the node_modules Storybook scope is absent, and
`git ls-files '*.stories.*'` is empty. This milestone authors the repository's Storybook and its five
story files from nothing, so its checks are node-side text reading and in-memory mutants, never a
rendered story, a story index, a preview global or a URL (INTENT C1, C4, C5). The recorded M075
fixture index `research/raw/m075-storybook-preview.json` carries only `id` and `title` per row and
stays M075's.

The pins a Storybook application touches, to be re-measured from the tree on every run rather than
typed: `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES` with 40 names
and the same file writes 10 `path: '` literals (`scripts/panel-copy.test.mjs:987-988` pins 10);
`apps/angular-ai-devtools/project.json:89-100` sets the initial budget at 520kb warning and 1mb
error; `scripts/panel-bundle-budget.test.mjs:81`, `:103` and `:110-134` hold
`EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` naming
M077 with a cumulative 68.41 kB move and a 603.85 kB ceiling; `apps/angular-ai-devtools/tsconfig.check.json`
includes `src/**/*.ts` over the panel app and `apps/angular-ai-devtools/tsconfig.app.json` excludes
only `src/**/*.spec.ts` and `src/**/*.test.ts`; `apps/angular-ai-devtools/project.json:127-138` sets
the `test` target include `**/*.spec.ts` and exclude `**/*.node.test.ts`; the `test` chain in
`package.json` runs `scripts/**/*.test.mjs`, `extension/**/*.test.mjs`, `src/**/*.test.ts`,
`src/**/*.spec.ts`, `.commandcode/skills/**/*.test.mjs` and `tests/held-out/**/*.test.mjs`, none of
which matches a `.stories.ts` file. `scripts/recordings.json` carries 36 rows and
`scripts/gate-integrity.test.mjs` closes its last `SUITE_DIFF_REASONS` block at line 6303. The
DevTools panel is not driven and no assertion here claims it:
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit.

## Approach

- Write `scripts/ds-story-inputs.test.mjs` as a `node:test` suite with one armed capture behind
  `M078_CAPTURE=1`, in the shape `scripts/story-explain-inputs.test.mjs` uses: the unarmed run
  re-derives every invariant value from the tree and asserts the committed record is exactly that
  derivation and that its own bytes did not move; the armed run re-derives, writes the record only
  when a value moved, refuses a candidate that is not the fixed point of its own default derivation,
  and a second armed run moves no byte.
- Derive the baseline the five declarations and the eight pin suites establish, re-read from the
  tree on every run: for each of the five rows parse the class name, the selector and the source
  path from the declaration's own source text, and record their sha256; record the sha256 of the
  five declaration files and of the eight pin suites — `apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts`,
  `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`,
  `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts`,
  `apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts`,
  `apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts`,
  `scripts/panel-harness-declaration.test.mjs`, `scripts/ds-tokens.test.mjs` and
  `scripts/panel-copy.test.mjs` — so the panel-unchanged proof T004 lands has a recorded baseline;
  and record the token stylesheet's line count and byte length read from
  `apps/angular-ai-devtools/src/styles.css`.
- Re-measure and record the panel pins: 40 `PANEL_SURFACES` names and 10 written route literals
  parsed from `apps/angular-ai-devtools/src/app/app.routes.ts`; `EXPECTED_INITIAL_BUDGET` 520kb and
  1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 and `MILESTONE_BUDGET_MOVE` (milestone M077, `costKb` 68.41,
  ceiling 603.85) parsed from `scripts/panel-bundle-budget.test.mjs`'s own constants; the
  `tsconfig.check.json` include and `tsconfig.app.json` includes and excludes; the panel test
  target's include and exclude; the `test` chain stages and globs parsed from `package.json`; and
  the count of `.stories.*` files and Storybook package entries measured as absences at this head.
- Record the pre-milestone Storybook absence as frozen provenance at `capture.head` — the zero
  `.stories.*` files, the zero Storybook entries in `package.json` and `package-lock.json`, the
  absent `.storybook` directory, the 36 recordings rows — and hold the unarmed run to re-deriving the
  invariant pins alone; the absence block states the head it was measured at and is never re-derived
  from a later tree, so the record does not go stale when T002 and T003 land the stories and pin.
- Publish `research/raw/m078-ds-story-inputs.json` with `schema`, `milestone: 'M078'`, `task: 'T001'`,
  `question`, `capture` (`command`, `check`, `records`, `head` from `git rev-parse HEAD`, `armedBy:
  'M078_CAPTURE=1'`, `reading` holding `head` to `capture.head` rather than HEAD), `declarations`
  (the five rows with class, selector, source path and sha256), `pinSuites` (the eight suite paths
  with their sha256), `stylesheet` (path, lines, bytes, sha256), `measured` (the re-measured panel
  pins) and `preMilestone` (the frozen absence block).
- Land this record's own row in `scripts/recordings.json` in this same task, naming
  `scripts/ds-story-inputs.test.mjs` and `M078_CAPTURE=1`, beside the existing rows and dropping
  none; append this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` after its
  last `Object.assign` block so no cited line above moves.
- Touch no product source under the panel app or the extension, install nothing, start no Storybook
  server and write no other record. Every path, selector and hash is carried as the exact code
  points the tree holds.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/ds-story-inputs.test.mjs` runs unarmed over the committed tree, derives every invariant
   field of `research/raw/m078-ds-story-inputs.json` from the tree and asserts the record is exactly
   that derivation and that its own bytes did not move; `M078_CAPTURE=1` re-derives and writes only
   on a moved value, a second armed run moves no byte, and mutants — a changed selector, a changed
   sha256, a changed surface count or a fabricated pin — redden naming the field and both values.
2. The recorded baseline carries the five design-system declarations with their class names,
   selectors and source paths verbatim — `PanelShellComponent`/`app-panel-shell`,
   `AnswerBlockComponent`/`app-answer`, `PanelToastOutletComponent`/`app-panel-toast`,
   `PanelConfirmDialogComponent`/`app-panel-confirm-dialog` and
   `PanelTooltipDirective`/`[appPanelTooltip]` — the sha256 of each declaration file and of the
   eight pin suites, and the token stylesheet `apps/angular-ai-devtools/src/styles.css` with its
   line count, byte length and sha256; a mutant inventing a sixth declaration or moving one hash
   reddens naming the row it changed.
3. The recorded panel pins are re-measured from the tree: 40 `PANEL_SURFACES` names, 10 written
   route literals, `EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44, the M077
   `MILESTONE_BUDGET_MOVE` 68.41 kB and its 603.85 kB ceiling, the `tsconfig.check.json` include, the
   panel test target's include and exclude, and the `test` chain's stages and globs; a mutant moving
   any count, constant or glob reddens naming it against the tree's own reading.
4. The pre-milestone absence is recorded as frozen provenance at `capture.head`: zero `.stories.*`
   files, zero Storybook entries in `package.json` and `package-lock.json`, no `.storybook`
   directory and 36 recordings rows; a mutant changing any absence value reddens naming the field.
5. `scripts/recordings.json` carries one added row for `research/raw/m078-ds-story-inputs.json`
   naming `scripts/ds-story-inputs.test.mjs` and `M078_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it.
6. The Verify runs the armed capture and the unarmed suite and manifest suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the before and after bytes and
   sha256 of the record, the head captured, the five declarations with their selectors and source
   paths, the eight pin-suite hashes, the measured counts and constants, the row landed, and that
   the placeholder Log names no path.

## Verify

```bash
M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs && node --test scripts/ds-story-inputs.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check scripts/ds-story-inputs.test.mjs research/raw/m078-ds-story-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the before and after bytes and sha256 of the measurement record, the head it was captured at, the five design-system declarations with their selectors and source paths, the eight pin-suite hashes, the measured surface, route, stylesheet and budget counts, the manifest row landed, and that the unarmed run and the manifest suite passed.
