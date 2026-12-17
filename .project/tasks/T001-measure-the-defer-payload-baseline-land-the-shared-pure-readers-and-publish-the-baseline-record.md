---
id: T001
title: Measure the defer-payload baseline, land the shared pure readers and publish the baseline record
wave: 1
status: done
deps: []
agent: build_T001
base: 589b9527821fb8c49f382c94abf842e5f606fdeb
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
- Landed the baseline record `research/raw/m081-defer-payload-cost-inputs.json` through its one armed writer `M081_CAPTURE=1 node --test scripts/defer-payload-cost-inputs.test.mjs` at capture head 425fb5d27b887eca6555d4cab4dab485221882fa; before the armed run the record was absent (no file, 0 bytes, no sha256), after it the record is 30982 bytes with sha256 5f0bdde1fc13149c670cb646ce8ecbeef601e194604acdeee1be12783a5fcb7f. A second armed run reported "nothing moved, nothing written" and left the same 30982 bytes and sha256 5f0bdde1fc13149c670cb646ce8ecbeef601e194604acdeee1be12783a5fcb7f, and the unarmed run left the same bytes and sha256 before and after, so the writer is idempotent and the default run writes nothing; the unarmed run with the record absent refused it by name (`research/raw/m081-defer-payload-cost-inputs.json is missing: run M081_CAPTURE=1 node --test scripts/defer-payload-cost-inputs.test.mjs`) and wrote no file.
- The record carries the observation schema readings at capture.head: the nine defer-block keys in committed order (type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode, rootNodes) with the before/after block values verbatim (state initial to complete, incrementalHydrationState dehydrated to hydrated, hasErrorBlock false, loadingBlock exists false, placeholderBlock exists true, triggers hydrate on interaction and on idle, hostNode `<!--ngh=d0-->`, rootNodes `<app-deferred>`), ssr-defer.json sha256 5bd31833755b2c25160d327a3ac204603b84e162ea2d19c50bed5ec00c740a0f; the six resource-entry keys in committed order (name, initiatorType, startTime, duration, transferSize, responseStatus) with the three result entry counts 0 / 1 / 1 across paths /, /?transfer=0 and /client, ssr-transfer.json sha256 d27e9864b8f3748e4d8729a8ba29534e24c85b3b6d3315f53ed72c6b4e9e55d2; and pairedResourceEntry null with pairedEntryCount 0 and absent true because no resource entry is paired with the defer block.
- The measured panel baseline at capture.head: 40 PANEL_SURFACES names, 40 LOADERS keys, 10 written route literals, 50 ordered paths, 204 digest rows, the copy record 31 surfaces, 179 declared sentences, 34 inline sentences, 213 compared sentences and 582 citations, 24 FACTS keys at panel-demo.ts:81, M061 counts 40/40/50/204/31/213 with 18 surface rows; the four budget constants EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44, MILESTONE_BUDGET_MOVE M079 75.95 with ceiling 611.39 and MILESTONE_INITIAL_KB 611.39 at declaration lines 81/103/110/138.
- The measured manifest at capture.head: 42 recordings rows, 6315 bytes, sha256 649b8ff538b994f364fa47d86e9530544fc6b7f9fba12ecc3fdf03790fa4a140 with its byte sentence; SUITE_DIFF_REASONS anchor line 3594 (const SUITE_DIFF_REASONS = {), 24 literal rows plus 124 assigned rows for 148 rows. The measured pins: the held-out PINS table at tests/held-out/fixture-explainers-unchanged.test.mjs lines 79-88, questions note line 589, suite sha256 6e2ebc2e9e60ef45a78ef6994a7d468c06e2c78a5e2a1d6716d170512fc2a2b6, four pinned explainer sources whose pinned and actual sha256 agree; fixture tree hashes 7db0d1b35915fcff34d8bc42ceafaa28ef1beabe for spikes/ng222-ssr (29 tracked files) and f91dafbfaf01d24f000cbb3230405ac95d772713 for spikes/ng222-app (53 tracked files); devtools-limit.ts lines 8-9 with sha256 653b006a08f970323de874ee9e1e6a7bc3a27282d7e3105654c9550c55aa2f3f; package.json 9 dependencies and 23 devDependencies matching the package-lock root entry name sets.
- Landed the recordings row in `scripts/recordings.json` for `research/raw/m081-defer-payload-cost-inputs.json` naming `scripts/defer-payload-cost-inputs.test.mjs` and `M081_CAPTURE=1`, beside the earlier 42 rows with none dropped (43 rows in the working manifest) and the `SUITE_DIFF_REASONS` row for `scripts/defer-payload-cost-inputs.test.mjs` appended in `scripts/gate-integrity.test.mjs` after its last Object.assign block (149 rows in the working gate file), moving no cited line above it; the shared pure readers live at `scripts/defer-payload-readers.mjs` and the suite is `scripts/defer-payload-cost-inputs.test.mjs` with 19 tests armed and 18 tests unarmed.
- Measured and wrote no product source: no file under apps/ or extension/ was changed, no fixture was modified, no dependency was installed, no browser, server or DevTools-panel drive was started, and no record other than the baseline record was written or hand-edited; a mutant `panelPins.panelSurfaces` 40 to 41 reddened the unarmed suite at "panelPins.panelSurfaces: recorded 41, derived 40" (5 failures of 18 tests) and the record restored byte-identically to 30982 bytes sha256 5f0bdde1fc13149c670cb646ce8ecbeef601e194604acdeee1be12783a5fcb7f.
- Landed paths: `scripts/defer-payload-readers.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `research/raw/m081-defer-payload-cost-inputs.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/prompt-capability-absent.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs` — each is read from this tree, ready.
