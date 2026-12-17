---
id: T001
title: Measure the trigger-payoff baseline, land the shared pure readers and publish the baseline record
wave: 1
status: done
deps: []
agent: build_T001
base: 0d0d03b9fe994d6ed4b29939f9a81ee05bf6e9ef
worktree: null
task_branch: null
files:
  - scripts/trigger-payoff-readers.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - research/raw/m082-trigger-payoff-inputs.json
  - scripts/recordings.json
  - scripts/gate-integrity.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/recordings-manifest.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/prompt-capability-absent.test.mjs
  - scripts/showcase-data.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/showcase-inventory.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
---

# T001 — Measure the trigger-payoff baseline, land the shared pure readers and publish the baseline record

## Context

This milestone reads what a defer trigger bought from the defer block record alone (INTENT C1-C4):
`DEF-S2` (`.project/archive/081-defer-payload-cost/research/def-s2-trigger-evidence.md`, verdict
`answered`) measured that `ng.ɵgetControlFlowBlocks(node)` returns `DeferBlockData` carrying the
nine fields `type`, `state` (`placeholder`/`loading`/`complete`/`error`/`initial`),
`incrementalHydrationState` (`not-configured`/`hydrated`/`dehydrated`), `hasErrorBlock`,
`loadingBlock`, `placeholderBlock`, `triggers`, `hostNode` and `rootNodes`, that `triggers` is a
sorted string array of the block's **configured** trigger strings only, and that the record carries
no fired trigger, no per-trigger state and no timestamp (C1, C2). The committed SSR-fixture
observation this milestone's record is written from is `research/raw/ssr-defer.json`
(`measuredAt` `2026-10-12T09:50:57.440Z`, `base` `http://localhost:4223`), whose `app-root` type-0
defer block carries the same nine keys in committed order and whose `before` reading is
`state: initial`, `incrementalHydrationState: dehydrated`, `triggers: ["hydrate on interaction", "on idle"]`
while its `after` reading is `state: complete`, `incrementalHydrationState: hydrated` and the same
two trigger strings (C1, C2).

The panel carries 41 `PANEL_SURFACES` names and 10 written route literals in
`apps/angular-ai-devtools/src/app/app.routes.ts`, 41 `LOADERS` keys and 24 `FACTS` keys in
`apps/angular-ai-devtools/src/app/panel-demo.ts`, so `orderedPaths` is 51; `extension/copy-digest.json`
carries 204 rows and `research/raw/m048-surface-copy.json` 31 surfaces, 179 declared sentences, 34
inline sentences and 582 citations, and `research/raw/m061-surface.json` carries 41 surfaces, 41
loader keys, 51 ordered paths, 19 surface rows and 204 digest rows (C3). `scripts/recordings.json`
carries 45 rows at this head and `SUITE_DIFF_REASONS` sits inside `scripts/gate-integrity.test.mjs`
at line 3594 with 155 rows (24 literal and 131 assigned). The budget pins
`EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 and
`MILESTONE_BUDGET_MOVE` `{ milestone: 'M081', costKb: 75.97 }` at the 611.41 kB ceiling in
`scripts/panel-bundle-budget.test.mjs`. The four held-out explainer pins live in
`tests/held-out/fixture-explainers-unchanged.test.mjs`, and the DevTools panel cannot be driven
(`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`); nothing here installs, serves
or drives anything (C6, E19, N12).

## Approach

- Write `scripts/trigger-payoff-readers.mjs` as the one pure text-reading module every later suite
  imports, beside the shape `scripts/defer-payload-readers.mjs` publishes: synchronous readers over
  the texts they are handed — `readPanelPins`, `readBudgetConstants`, `readTriggerBlockShape`,
  `readManifestRows`, `readGateReasons`, `readHeldOutPins`, `readPackageSnapshot` and
  `maskStringLiterals` — that read no file of their own, import no file-system module, read no DOM,
  page global, URL, clock or network, write nothing into their inputs, answer deep-equal on a second
  call without moving their inputs, and refuse an empty or comment-only search space by name.
  `readTriggerBlockShape` reads the committed defer observation's `app-root` type-0 block from its
  own JSON text: the nine block keys in their committed order, the `before` and `after` values
  verbatim, the transition the two readings record and the observation's `measuredAt` and `base`
  provenance, refusing a reading carrying no type-0 block or more than one.
  `maskStringLiterals` masks string and template literal contents and comments so a later suite's
  quotation of a declaration is a citation rather than a second copy.
- Write `scripts/trigger-payoff-inputs.test.mjs` as a `node:test` suite with one armed capture
  behind `M082_CAPTURE=1` in the shape `scripts/showcase-stories-inputs.test.mjs` uses: the default
  run re-derives every invariant field from the tree at the record's own `capture.head` (through
  `git show` of that head, never the working tree, so later landings move nothing in this
  baseline), asserts the committed record is exactly that derivation and that its own bytes did not
  move, and refuses a missing record by name; the armed run re-derives, writes only when a value
  moved, refuses a candidate that is not the fixed point of its own default derivation, and a second
  armed run moves no byte.
- Measure and record the committed observation at `capture.head`: the sha256 of
  `research/raw/ssr-defer.json`, the nine keys of the `app-root` type-0 defer block in their
  committed order with the block's before and after values quoted verbatim (`state` `initial` to
  `complete`, `incrementalHydrationState` `dehydrated` to `hydrated`, `triggers`
  `["hydrate on interaction", "on idle"]` on both sides, `hasErrorBlock` false, `loadingBlock`
  exists false, `placeholderBlock` exists true, `hostNode` and `rootNodes`), the observation's
  `measuredAt`, `base` and `trigger` strings, the other block keys the observation carries, and the
  fact that the record names no fired trigger.
- Measure and record the panel baseline at `capture.head`: the 41 `PANEL_SURFACES` names, 10
  written route literals, 41 `LOADERS` keys, 24 `FACTS` keys, 51 ordered paths, 204 digest rows, the
  copy record's 31 surfaces and 179 declared / 34 inline sentences with 582 citations, the M061
  counts 41/41/51/204/31/213 and its 19 surface rows, the four budget constants, the 45 recordings
  rows, the `SUITE_DIFF_REASONS` anchor line and row count, the manifest bytes, the hashes of the
  four pinned explainer sources and the fixture trees `spikes/ng222-ssr` and `spikes/ng222-app`, the
  dependency and devDependency name sets parsed from `package.json` and the root entry list of
  `package-lock.json`, and the `devtools-limit.ts` line pair.
- Publish `research/raw/m082-trigger-payoff-inputs.json` with `schema`
  (`m082-trigger-payoff-inputs/v1`), `milestone: 'M082'`, `task: 'T001'`, `question`, `capture`
  (`command`, `check`, `records`, `head` from `git rev-parse HEAD`, `armedBy: 'M082_CAPTURE=1'`, and
  a `reading` stating its head is held to `capture.head` rather than HEAD), `observation`, `fields`,
  `panelPins`, `budget`, `manifest`, `diagnostics`, `pins`, `explainers` and `dependencies`. Every
  numeric byte total the record states carries its own prose sentence stating that total with the
  word bytes so `scripts/recording-consistency.test.mjs` reads the prose against the same record; no
  byte count is stated without the word bytes.
- Land this record's own row in `scripts/recordings.json` naming
  `scripts/trigger-payoff-inputs.test.mjs` and `M082_CAPTURE=1`, beside the existing 45 rows and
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

1. `scripts/trigger-payoff-inputs.test.mjs` runs unarmed over the committed tree, derives every
   invariant field of `research/raw/m082-trigger-payoff-inputs.json` from the tree at
   `capture.head` through `git show` of that head, asserts the record is exactly that derivation and
   that its own bytes did not move, refuses a missing record by name; `M082_CAPTURE=1` re-derives and
   writes only on a moved value, a second armed run moves no byte, and mutants — a changed selector,
   count, constant, sha256, dependency name or manifest row — redden naming the field and both
   values.
2. The record carries the committed observation's schema reading at `capture.head`: the nine
   defer-block keys in their committed order with the block's before and after `state`,
   `incrementalHydrationState`, `triggers`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`,
   `hostNode` and `rootNodes` verbatim (`state` `initial` to `complete`,
   `incrementalHydrationState` `dehydrated` to `hydrated`, `triggers` the same two strings on both
   sides), the observation's `measuredAt`, `base` and `trigger` strings, and the fact that the record
   names no fired trigger, no per-trigger state and no timestamp; a mutant changing a key, value or
   count reddens naming the field and both values.
3. The record carries the panel baseline 41/41/10/51/204/31/213, the 24 `FACTS` keys, the M061
   counts 41/41/51/204/31/213 with 19 surface rows, the four budget constants with the M081 move at
   its 611.41 kB ceiling, the 45 recordings rows, the `SUITE_DIFF_REASONS` anchor (line 3594) and row
   count (155), the manifest bytes, the four pinned explainer hashes, the two fixture tree hashes,
   the dependency snapshot and the `devtools-limit.ts` line pair, all re-read at `capture.head` on
   every run; a mutant moving any count, constant or hash reddens naming it against the tree's own
   reading.
4. `scripts/trigger-payoff-readers.mjs` exports the pure readers of the Approach, imports no
   file-system module and reads no file of its own, answers deep-equal on a second call without
   moving its inputs, refuses an empty or comment-only search space by name, and distinguishes a
   quotation inside a string literal or a comment from a declaration in code; the suite proves every
   real file it read byte-identical by sha256 at the end.
5. `scripts/recordings.json` carries one added row for
   `research/raw/m082-trigger-payoff-inputs.json` naming `scripts/trigger-payoff-inputs.test.mjs`
   and `M082_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it; every numeric byte total the record states is stated in prose with the word
   bytes and `scripts/recording-consistency.test.mjs` is green.
6. The Verify runs the armed capture, the unarmed suite with the manifest and
   recording-consistency suites, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the record's before and after bytes and sha256, the head captured,
   the field names and baseline readings, the row landed, and the placeholder Log line names no path.
7. No product source under `apps/` or `extension/` is changed, no fixture is modified, no dependency
   is installed and no record other than the baseline record is written or hand-edited.

## Verify

```bash
M082_CAPTURE=1 node --test scripts/trigger-payoff-inputs.test.mjs && node --test scripts/trigger-payoff-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/trigger-payoff-readers.mjs scripts/trigger-payoff-inputs.test.mjs research/raw/m082-trigger-payoff-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the baseline record's before and after bytes and sha256, the head it was captured at, the observation field readings, the measured panel, budget and manifest counts, the row landed and that no product source was touched.
- T001 landed — captured at head `bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2`; `research/raw/m082-trigger-payoff-inputs.json` before the armed writer ran was absent (0 bytes, no sha256) and after it was 35043 bytes, sha256 `5834b3a42c79692563582d5fdb65ad09c0f85b9e21831fcb2e36fcbdab081b6c`; a second and third armed run of `M082_CAPTURE=1 node --test scripts/trigger-payoff-inputs.test.mjs` moved no byte (35043 bytes, same sha256) and the unarmed run wrote nothing (35043 bytes, same sha256 before and after); `scripts/trigger-payoff-readers.mjs` exports the eight pure readers (maskStringLiterals, readPanelPins, readBudgetConstants, readTriggerBlockShape, readManifestRows, readGateReasons, readHeldOutPins, readPackageSnapshot); `scripts/trigger-payoff-inputs.test.mjs` runs 19 tests unarmed and 20 armed, all passing, and reddens on an in-memory/record mutant of panelPins.panelSurfaces naming `panelPins.panelSurfaces: recorded 42, derived 41` with the record restored byte-identical; the record's top-level fields are schema `m082-trigger-payoff-inputs/v1`, milestone M082, task T001, question, capture, observation, fields, panelPins, budget, manifest, diagnostics, pins, explainers and dependencies; the observation `research/raw/ssr-defer.json` at capture.head has sha256 `5bd31833755b2c25160d327a3ac204603b84e162ea2d19c50bed5ec00c740a0f`, the app-root type-0 block carries the nine keys type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode and rootNodes in that order, state initial to complete, incrementalHydrationState dehydrated to hydrated, triggers ["hydrate on interaction","on idle"] on both sides, hasErrorBlock false, loadingBlock exists false, placeholderBlock exists true, hostNode `<!--ngh=d0-->`, rootNodes ["<app-deferred>"], provenance measuredAt 2026-10-12T09:50:57.440Z, base http://localhost:4223, trigger "hydrate on interaction; one click on the Deferred click button", the other block containers body, app-root, app-page and app-page h1 with their type-1 and type-0 keys, and it names no fired trigger, no per-trigger state and no timestamp; panelPins 41/41/10/51/204/31/213 with FACTS 24 keys at line 82, copy record 31 surfaces/179 declared/34 inline/213 compared/582 citations and M061 counts 41/41/51/204/31/213 with 19 surface rows; budget 520kb/1mb over PRE_MILESTONE_INITIAL_KB 535.44 with MILESTONE_BUDGET_MOVE M081 75.97 at the 611.41 kB ceiling, declarations at lines 81/103/110/138; manifest recordings 45 rows at capture.head, 6781 bytes, sha256 `e967f4ac37e13f2f0d52827c1cc8fb2feaabfd418215aac55b415bccb7c49c5e` with the prose byte statement, gate SUITE_DIFF_REASONS anchor line 3594 with 155 rows (24 literal and 131 assigned), pins suite sha256 `6e2ebc2e9e60ef45a78ef6994a7d468c06e2c78a5e2a1d6716d170512fc2a2b6` with PINS table lines 79-88 and questions line 589, four pinned explainer hashes, fixture tree hashes 7db0d1b35915fcff34d8bc42ceafaa28ef1beabe (29 files) and f91dafbfaf01d24f000cbb3230405ac95d772713 (53 files), dependencies 9/23 matching the lock root, and devtools-limit.ts lines 8-9 with sha256 `653b006a08f970323de874ee9e1e6a7bc3a27282d7e3105654c9550c55aa2f3f`; the row for `research/raw/m082-trigger-payoff-inputs.json` naming `scripts/trigger-payoff-inputs.test.mjs` and `M082_CAPTURE=1` was landed in `scripts/recordings.json` (45 to 46 rows, no earlier row dropped) and the suite row was appended to `scripts/gate-integrity.test.mjs` at row 155 of 156 after the last block moving no cited line above it; no product source under apps/ or extension/, no fixture, no dependency and no other record was changed or hand-edited.
- Landed paths: `scripts/trigger-payoff-readers.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `research/raw/m082-trigger-payoff-inputs.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/recordings-manifest.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/prompt-capability-absent.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs` — each is read from this tree, ready.
