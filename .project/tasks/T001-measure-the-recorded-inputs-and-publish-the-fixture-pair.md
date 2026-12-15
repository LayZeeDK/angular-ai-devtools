---
id: T001
title: Measure the recorded story index and component names and publish the fixture pair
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
  - research/raw/m076-story-gap-inputs.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/story-gap-inputs.test.mjs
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

# T001 — Measure the recorded story index and component names and publish the fixture pair

## Context

M076 is a join over two recorded inputs and one new panel surface; no Storybook application exists at
this head (INTENT C2) and nothing is installed. The story side is the story index M075 recorded
verbatim in `research/raw/m075-storybook-preview.json`, `fixture.storyIndex`: three entries with only
`id` and `title` — `storybook-fixture--default` and `storybook-fixture--labeled` sharing the title
`Storybook Fixture — café <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled`
(`extension/storybook-index.js:147-169` reduces every entry to those two fields). The component side
is the record shape `extension/component-search.js:11-28` already reads
(`{ components: [{ name, instanceCount }], source }`, closed reason set at `:48-54`, `source`
readable exactly at `{ state: 'read' }` at `:70-76`), and the names this repository measured for it
are recorded in `research/raw/m047-names-and-absences.json`: `app-counter` for the fixture's counter
component (`per-check-host-tag`) and `app` for its App class (`per-check-class-name`), the identifiers
`extension/agent-main.js:1294-1311` implements in `pickComponentName`.

No story-gap code, route, pane, message or record exists at this head: `git grep -n -i
'story-gap\|story gap' -- extension apps scripts` exits 1. The panel carries 39 surfaces, 39 loader
keys, 48 ordered paths and 204 digest rows with 0 pane sentences for the M075 pane
(`research/raw/m061-surface.json`), and the declared initial-bundle move names M075's 68.29 kB over
the 535.44 kB baseline with a 603.73 kB ceiling (`scripts/panel-bundle-budget.test.mjs:110-134`).
`scripts/recordings.json` carries 32 rows and every record under `research/raw/` carrying an armed
capture owes one (`scripts/recordings-manifest.test.mjs`).

The join key rule is the roadmap's own Risk and this intent's SC1 and SC2: a story's derived component
name is the leading segment of its `id` before the first `--`, the whole `id` where it carries no
`--`, compared code-point for code-point with a component's `name`; the human `title` is never the
key. This task measures both inputs and publishes them as one fixture pair; it writes no product code.

## Approach

- Write `scripts/story-gap-inputs.test.mjs` as a `node:test` suite with one armed capture behind
  `M076_CAPTURE=1`, in the shape `scripts/storybook-index.test.mjs` and the M075 census suites use:
  the unarmed run derives every value from the records on disk and asserts the record is exactly what
  this head derives and that its own bytes did not move; the armed run re-derives, writes the record
  only when a value moved, and a second armed run moves no byte.
- The suite reads `research/raw/m075-storybook-preview.json`'s `fixture.storyIndex` verbatim and
  `research/raw/m047-names-and-absences.json`'s two measured names for the component side (the quoted
  fixture names its `per-check-host-tag` and `per-check-class-name` sources carry), asserts those
  names are `app-counter` and `app`, and builds the recorded component record from them:
  `{ components: [{ name: 'app-counter', instanceCount: null }, { name: 'app', instanceCount: null }], source: { state: 'read' } }`
  — the shape `extension/component-search.js` reads, with each `instanceCount` stated as `null`
  because the M047 measurement recorded names and not counts, so no count is invented (N1).
- Derive each story's component name by the join key rule — the leading segment before the first
  `--`, the whole `id` where it carries none — and record the derivation beside its inputs: the three
  recorded ids derive `storybook-fixture`, `storybook-fixture` and `example`, so a join over the pair
  leaves both components uncovered and all three stories naming an unknown component. The suite
  asserts those derived names and that the pair carries at least one component with no story and at
  least one story naming an unknown component (INTENT SC4).
- Measure and record the counts a later task pays: 39 panel surfaces, 39 loader keys, 48 ordered
  paths, 204 digest rows, 0 pane sentences for the M075 pane, the 603.73 kB declared ceiling over the
  535.44 kB baseline, and the absence of any story-gap code, route, pane or record at this head
  (`git grep` over `extension`, `apps` and `scripts` exits 1, no `.stories.*` file exists, and no
  content-script declaration carries `all_frames`). Each count is re-measured from the tree, not
  typed.
- Publish `research/raw/m076-story-gap-inputs.json` with `schema`, `milestone: 'M076'`, `task:
  'T001'`, `question`, `capture` (`command`, `check`, `records`, `head` from `git rev-parse HEAD`,
  `armedBy: 'M076_CAPTURE=1'`, `reading` holding `head` to `capture.head` rather than HEAD),
  `storyIndex` (the three entries verbatim with the record and pointer they come from, and their
  derived component names), `componentRecord` (the recorded record above with the record and source
  it is measured from), `derived` (the uncovered components and unknown stories the pair yields) and
  `measured` (the counts and absences above).
- Land this record's own row in `scripts/recordings.json` in this same task, naming
  `scripts/story-gap-inputs.test.mjs` and `M076_CAPTURE=1`, beside the existing rows and dropping
  none — `scripts/recordings-manifest.test.mjs` requires a row for every record carrying an armed
  capture. Add this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`,
  appended after the last `Object.assign` block so no cited line above moves.
- Touch no product source under `extension/` or `apps/angular-ai-devtools/src`, install nothing, and
  write no other record. The component names, the story ids and the titles are carried as the exact
  code points the records hold — nothing trimmed, folded, normalised or interpreted.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-gap-inputs.test.mjs` runs unarmed over the committed tree and derives every field
   of `research/raw/m076-story-gap-inputs.json` from `research/raw/m075-storybook-preview.json` and
   `research/raw/m047-names-and-absences.json`, asserting the record is exactly what this head derives
   and that its own bytes did not move; the arm `M076_CAPTURE=1` re-derives and writes only on a moved
   value, a second armed run moves no byte, and the suite's own mutants — a changed derived name, a
   dropped story entry, a fabricated component name or count — redden naming the value that moved.
2. The recorded fixture pair carries the three story entries verbatim with their derived component
   names `storybook-fixture` and `example`, and the recorded component record in the shape
   `extension/component-search.js` reads with the two measured names `app-counter` and `app` and
   `source: { state: 'read' }`; a join over the pair yields both components uncovered and all three
   stories naming an unknown component, so the pair carries at least one of each gap kind.
3. The measured counts are re-measured from this tree and recorded: 39 panel surfaces, 39 loader
   keys, 48 ordered paths, 204 digest rows, 0 sentences for the M075 pane, the 603.73 kB ceiling over
   the 535.44 kB baseline, no content-script declaration carrying `all_frames`, no `.stories.*` file,
   and no story-gap code, route, pane or record at this head; a mutant changing any count reddens
   naming the count it reported against the tree's own reading.
4. `scripts/recordings.json` carries one added row for `research/raw/m076-story-gap-inputs.json`
   naming `scripts/story-gap-inputs.test.mjs` and `M076_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it.
5. The Verify runs the armed capture and the unarmed suite and manifest suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the before and after bytes and
   sha256 of the record, the head captured, the derived names, the measured counts and the row
   landed, and names no path in this planner-written placeholder.

## Verify

```bash
M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && node --test scripts/story-gap-inputs.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check scripts/story-gap-inputs.test.mjs research/raw/m076-story-gap-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the before and after bytes and sha256 of the fixture-pair record, the head it was captured at, both sides' derived names, the measured surface and budget counts, the manifest row landed, and that the unarmed run and the manifest suite passed.
