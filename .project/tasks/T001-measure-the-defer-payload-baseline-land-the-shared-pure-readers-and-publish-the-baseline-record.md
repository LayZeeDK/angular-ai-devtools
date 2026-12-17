---
id: T001
title: Measure the defer-payload baseline, land the shared pure readers and publish the baseline record
wave: 1
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/defer-payload-readers.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - research/raw/m081-defer-payload-cost-inputs.json
  - scripts/recordings.json
  - scripts/gate-integrity.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/prompt-capability-absent.test.mjs
  - scripts/showcase-data.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/showcase-inventory.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
---

# T001 — Measure the defer-payload baseline, land the shared pure readers and publish the baseline record

## Context

This milestone records what the page exposes for a deferred chunk (INTENT C1-C4): no defer-block or
byte-cost reading exists in the tools, Angular's `ng.ɵgetControlFlowBlocks(node)` `DeferBlockData`
carries only `type`, `state` (`placeholder`/`loading`/`complete`/`error`/`initial`),
`incrementalHydrationState` (`not-configured`/`hydrated`/`dehydrated`), `hasErrorBlock`,
`loadingBlock`, `placeholderBlock`, `triggers`, `hostNode` and `rootNodes` and no chunk name, URL,
byte size or timestamp, and the page's only byte-cost observable is Resource Timing's per-resource
`transferSize`. The two committed observations this milestone's record is written from are
`research/raw/ssr-defer.json` (the SSR block before and after hydration, the same nine keys, `state`
`initial` to `complete`, `incrementalHydrationState` `dehydrated` to `hydrated`, `triggers`
`["hydrate on interaction", "on idle"]`, `hostNode` `"<!--ngh=d0-->"`, `rootNodes`
`["<app-deferred>"]`, and no resource entry for it) and `research/raw/ssr-transfer.json` (the
`http://localhost:4223/api/items` fetch entries carrying `name`, `initiatorType`, `startTime`,
`duration`, `transferSize` and `responseStatus`, with `resourceTimingApi: []` on `/`).

The panel carries 40 `PANEL_SURFACES` names and 10 written route literals in
`apps/angular-ai-devtools/src/app/app.routes.ts`, 40 `LOADERS` keys and 24 `FACTS` keys in
`apps/angular-ai-devtools/src/app/panel-demo.ts`, so `orderedPaths` is 50; `extension/copy-digest.json`
carries 204 rows and `research/raw/m048-surface-copy.json` 31 surfaces, 179 declared sentences, 34
inline sentences and 582 citations, and `research/raw/m061-surface.json` carries 40 surfaces, 40
loader keys, 50 ordered paths, 18 surface rows and 204 digest rows. `scripts/recordings.json`
carries 42 rows at this head and `SUITE_DIFF_REASONS` sits inside
`scripts/gate-integrity.test.mjs`. The budget pins `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`,
`PRE_MILESTONE_INITIAL_KB` 535.44 and `MILESTONE_BUDGET_MOVE`
`{ milestone: 'M079', costKb: 75.95 }` at the 611.39 kB ceiling in
`scripts/panel-bundle-budget.test.mjs`. The four held-out explainer pins live in
`tests/held-out/fixture-explainers-unchanged.test.mjs`, and the DevTools panel cannot be driven
(`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`); nothing here installs, serves
or drives anything (INTENT C8, N12).

## Approach

- Write `scripts/defer-payload-readers.mjs` as the one pure text-reading module every later suite
  imports: synchronous readers over the texts they are handed — `readPanelPins`, `readBudgetConstants`,
  `readDeferBlockShape`, `readResourceShape`, `readManifestRows`, `readGateReasons`,
  `readHeldOutPins`, `readPackageSnapshot` and `maskStringLiterals` — that read no file of their own,
  import no file-system module, read no DOM, page global, URL, clock or network, write nothing into
  their inputs, answer deep-equal on a second call without moving their inputs, and refuse an empty or
  comment-only search space by name. `maskStringLiterals` masks string and template literal contents
  and comments so a later suite's quotation of a declaration is a citation rather than a second copy.
- Write `scripts/defer-payload-cost-inputs.test.mjs` as a `node:test` suite with one armed capture
  behind `M081_CAPTURE=1` in the shape `scripts/showcase-stories-inputs.test.mjs` uses: the default
  run re-derives every invariant field from the tree at the record's own `capture.head` (through
  `git show <head>:<path>`, never the working tree, so later landings move nothing in this baseline),
  asserts the committed record is exactly that derivation and that its own bytes did not move, and
  refuses a missing record by name; the armed run re-derives, writes only when a value moved, refuses
  a candidate that is not the fixed point of its own default derivation, and a second armed run moves
  no byte.
- Measure and record the two committed observations at `capture.head`: the sha256 of
  `research/raw/ssr-defer.json` and `research/raw/ssr-transfer.json`, the nine keys of the
  `after.blocks["app-root"]` type-0 defer block in their committed order with the block's own values
  quoted, the six keys of the `resourceTimingApi` entries in their committed order and per-result
  counts, and the fact that no entry is paired with the block.
- Measure and record the panel baseline at `capture.head`: the 40 `PANEL_SURFACES` names, 10 written
  route literals, 40 `LOADERS` keys, 24 `FACTS` keys, 50 ordered paths, 204 digest rows, the copy
  record's 31 surfaces and 179 declared / 34 inline sentences with 582 citations, the M061 counts
  40/40/50/204 and its 18 surface rows, the four budget constants, the 42 recordings rows, the
  `SUITE_DIFF_REASONS` anchor line and row count, the 42-row manifest bytes, the hashes of the four
  pinned explainer sources and the fixture trees `spikes/ng222-ssr` and `spikes/ng222-app`, the
  dependency and devDependency name sets parsed from `package.json` and the root entry list of
  `package-lock.json`, and the `devtools-limit.ts` line pair.
- Publish `research/raw/m081-defer-payload-cost-inputs.json` with `schema`
  (`m081-defer-payload-cost-inputs/v1`), `milestone: 'M081'`, `task: 'T001'`, `question`, `capture`
  (`command`, `check`, `records`, `head` from `git rev-parse HEAD`, `armedBy: 'M081_CAPTURE=1'`, and a
  `reading` stating its head is held to `capture.head` rather than HEAD), `observations`, `fields`,
  `panelPins`, `budget`, `manifest`, `diagnostics`, `pins`, `explainers` and `dependencies`. Every
  numeric byte total the record states carries its own prose sentence stating that total with the word
  bytes so `scripts/recording-consistency.test.mjs` reads the prose against the same record; no byte
  count is stated without the word bytes.
- Land this record's own row in `scripts/recordings.json` naming
  `scripts/defer-payload-cost-inputs.test.mjs` and `M081_CAPTURE=1`, beside the existing 42 rows and
  dropping none; append this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`
  after its last block so no cited line above moves.
- Touch no product source under the panel app or the extension, install nothing, start no browser,
  DevTools-panel drive or fixture server and write no other record. Every path, selector, hash, field
  name and count is carried as the exact code points the tree holds.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/defer-payload-cost-inputs.test.mjs` runs unarmed over the committed tree, derives every
   invariant field of `research/raw/m081-defer-payload-cost-inputs.json` from the tree at
   `capture.head` through `git show <head>:<path>`, asserts the record is exactly that derivation and
   that its own bytes did not move, refuses a missing record by name; `M081_CAPTURE=1` re-derives and
   writes only on a moved value, a second armed run moves no byte, and mutants — a changed selector,
   count, constant, sha256, dependency name or manifest row — redden naming the field and both values.
2. The record carries the two observations' schema readings at `capture.head`: `ssr-defer.json`'s
   nine defer-block keys in their committed order with the block's `state`, `incrementalHydrationState`,
   `triggers`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `hostNode` and `rootNodes`
   verbatim, `ssr-transfer.json`'s six resource keys in their committed order with the three results'
   entry counts, and the absence of any paired resource entry for the defer block; a mutant changing a
   key, value or count reddens naming the field and both values.
3. The record carries the panel baseline 40/40/10/50/204/31/213, the 24 `FACTS` keys, the M061 counts
   40/40/50/204 with 18 surface rows, the four budget constants with the M079 move at its 611.39 kB
   ceiling, the 42 recordings rows, the `SUITE_DIFF_REASONS` anchor and row count, the 42-row manifest
   bytes, the four pinned explainer hashes, the two fixture tree hashes, the dependency snapshot and
   the `devtools-limit.ts` line pair, all re-read at `capture.head` on every run; a mutant moving any
   count, constant or hash reddens naming it against the tree's own reading.
4. `scripts/defer-payload-readers.mjs` exports the pure readers of the Approach, imports no
   file-system module and reads no file of its own, answers deep-equal on a second call without
   moving its inputs, refuses an empty or comment-only search space by name, and distinguishes a
   quotation inside a string literal or a comment from a declaration in code; the suite proves every
   real file it read byte-identical by sha256 at the end.
5. `scripts/recordings.json` carries one added row for
   `research/raw/m081-defer-payload-cost-inputs.json` naming
   `scripts/defer-payload-cost-inputs.test.mjs` and `M081_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no cited
   line above it; every numeric byte total the record states is stated in prose with the word bytes
   and `scripts/recording-consistency.test.mjs` is green.
6. The Verify runs the armed capture, the unarmed suite with the manifest and recording-consistency
   suites, `npm run check` and ends with `npx prettier --check` on every touched file; the Log records
   the record's before and after bytes and sha256, the head captured, the field names and baseline
   readings, the row landed, and the placeholder Log line names no path.
7. No product source under `apps/` or `extension/` is changed, no fixture is modified, no dependency
   is installed and no record other than the baseline record is written or hand-edited.

## Verify

```bash
M081_CAPTURE=1 node --test scripts/defer-payload-cost-inputs.test.mjs && node --test scripts/defer-payload-cost-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/defer-payload-readers.mjs scripts/defer-payload-cost-inputs.test.mjs research/raw/m081-defer-payload-cost-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the baseline record's before and after bytes and sha256, the head it was captured at, the observation field readings, the measured panel, budget and manifest counts, the row landed and that no product source was touched.
