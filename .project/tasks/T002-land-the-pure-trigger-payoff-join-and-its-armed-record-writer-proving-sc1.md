---
id: T002
title: Land the pure trigger-payoff join and its armed record writer, proving SC1
wave: 2
status: done
deps: [T001]
agent: build_T002
base: 17244368f955b0968345624ac9be5c9f2d0ba1c6
worktree: null
task_branch: null
files:
  - extension/trigger-payoff.js
  - scripts/trigger-payoff.test.mjs
  - research/raw/m082-trigger-payoff-record.json
  - scripts/recordings.json
  - scripts/gate-integrity.test.mjs
  - scripts/trigger-payoff-readers.mjs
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
  - scripts/trigger-payoff-inputs.test.mjs
---

# T002 — Land the pure trigger-payoff join and its armed record writer, proving SC1

## Context

The defer block record names no fired trigger and no timestamp (INTENT C1, C2): `DEF-S2`
(`.project/archive/081-defer-payload-cost/research/def-s2-trigger-evidence.md`, verdict `answered`)
reads `node_modules/@angular/core/types/core.d.ts:8718-8719` (`triggers: string[]`, the stringified
version of the block's triggers) and `_debug_node-chunk.mjs:11805`
(`Array.from(tDetails.debug.triggers).sort()`), and the committed SSR-fixture observation
`research/raw/ssr-defer.json` shows the block's `triggers` unchanged before and after hydration
(`["hydrate on interaction", "on idle"]`) while `state` moves `initial` to `complete` and
`incrementalHydrationState` moves `dehydrated` to `hydrated`. The SSR fixture under `spikes/ng222-ssr` has no installed
dependencies or built output at this head, so no live
capture is taken and no fixture is changed (INTENT C6, N12).

This milestone therefore writes its own record from the existing `ng.ɵgetControlFlowBlocks`
observation, pairs a block's before and after observations by the record's own ids, states that
observation-window pairing limit, reports a finding naming the block, its configured trigger
strings verbatim and the state it moved between, and reports cannot-tell with a named closed reason
for every block whose trigger movement cannot be read — never naming a fired trigger the record does
not carry (INTENT Goal, SC1-SC3, C4, N1, N2, N7). The SSR fixture's committed before/after pair is
the positive case. The suite is `scripts/trigger-payoff.test.mjs`, the module is
`extension/trigger-payoff.js`, and the record it writes under `M082_CAPTURE=1` is
`research/raw/m082-trigger-payoff-record.json`; its manifest row lands in `scripts/recordings.json`
and its `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs`.

## Approach

- Write `extension/trigger-payoff.js` in the published-global style of
  `extension/defer-payload-cost.js`: one pure synchronous function `triggerPayoff(record)` over
  exactly the record it is handed, answering the five-key object the interface contract states and
  no sixth, published on `globalThis.angularAiTriggerPayoff` and `globalThis.triggerPayoff` beside
  the published field lists `DEFER_FIELDS`, `PAIRING_FIELDS`, `STATES`, `OUTCOMES`, `REASONS` and
  `LIMIT`. It reads no DOM, no page global (`ng`, `performance`, `window`, `document`), no
  `chrome.*`, no clock, no URL, no network, no `process` or `require` and no second record, and it
  writes nothing into the record it is handed; the record it reads carries only `observation` (the
  record's own observation object, naming the committed observation's `source`, `measuredAt` and
  `base`), `observations` (each with `observationId`, `blockId`, `side` `before` or `after` and the
  nine `DEFER_FIELDS`) and `blocks` (each with `blockId`, `beforeId` and `afterId` naming the block's
  own two observations).
- A block answers a `moved` row only when the record is readable, its `blockId`, `beforeId` and
  `afterId` are strings, both referenced observations exist and no observation is referenced by
  another block or another side, the `before` observation carries `side: 'before'` and the `after`
  observation carries `side: 'after'`, each observation carries exactly the nine `DEFER_FIELDS`, the
  `after` observation's `triggers` array carries at least one string, and the two observations'
  `state` or `incrementalHydrationState` differ; the `moved` row names the block's `id` verbatim,
  the configured trigger strings array verbatim in the record's own order, the before and after
  `state` and `incrementalHydrationState` values verbatim, `outcome: 'moved'` and `reason: null`.
  Everything else answers a `cannot-tell` row carrying one closed reason word and no trigger string
  and no state value; the answer's `limit` is `LIMIT`
  (`observation-window-pairing-no-recorded-fired-trigger`) when at least one `moved` row answered
  and the record is readable, else `null`; the answer's `reason` is `null` when the answer is
  `answered`, else the first cannot-tell row's reason in block order, `no-paired-observation` for a
  record with zero blocks, and `record-unreadable` when the record or a row is not the shape above.
  Blocks keep the record's own order and are never re-sorted, one block's observations are never
  reported against a neighbour, and no row, value or word is trimmed, normalised, rounded,
  re-ordered, de-duplicated or re-formatted.
- Write `scripts/trigger-payoff.test.mjs` as the armed writer and the SC1 proof, in the shape
  `scripts/defer-payload-cost.test.mjs` uses: an `M082_CAPTURE=1` armed run derives
  `research/raw/m082-trigger-payoff-record.json` from the committed observation
  `research/raw/ssr-defer.json` read as text — one block `blockId: 'ssr-fixture-b0'` pairing the
  observation `ssr-fixture-b0:before` (`side: 'before'`) with `ssr-fixture-b0:after` (`side: 'after'`),
  each observation carrying the `app-root` type-0 block's nine fields verbatim at that side, the
  record's `observation` carrying the committed observation's `source`, `measuredAt` and `base`
  verbatim, and a top-level `label` naming the block as the committed SSR-fixture pair with a
  statement that it is a committed observation and no live capture. The armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; the default run asserts the committed record is exactly that
  derivation and its own bytes did not move.
- Prove SC1 (E1, E2, E3, E20) over the committed module evaluated in a bare `node:vm` context and
  the committed record: one `moved` row for `ssr-fixture-b0` naming its `triggers`
  `["hydrate on interaction", "on idle"]` verbatim and in the record's own order, its before and
  after `state` (`initial` to `complete`) and `incrementalHydrationState` (`dehydrated` to
  `hydrated`), with the stated limit; a crafted in-memory record whose block's before and after
  states are equal answers `cannot-tell` and never a movement. Carry the named in-memory mutants each
  applied to an in-memory copy so the tree is never written: a hardcoded trigger string, a guessed
  trigger taken from another block or field, a re-ordered trigger array, a de-duplicated trigger
  array, a dropped trigger string, a renamed before or after state, an invented state movement, a
  reported movement for an equal-state block, a trimmed or case-folded trigger string, a trimmed
  trigger array and a claim that the record named a fired trigger — each redden naming the block,
  the value or the code point it changed (E1, E2, E3, E20). No finding, assertion or test title may
  claim a cause, a remedy, a schematic or a modern-Angular pattern the record does not carry, and
  the finding states the observation-window pairing limit and never claims Angular recorded which
  trigger fired (N1, N2, N7).
- Land `research/raw/m082-trigger-payoff-record.json`'s row in `scripts/recordings.json` naming
  `scripts/trigger-payoff.test.mjs` and `M082_CAPTURE=1`, beside the rows already there and dropping
  none; append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` after its
  last block so no cited line above moves. Touch no product source under the panel app or the
  fixture, install nothing, start no browser and claim no live capture: the judgment prohibition N12
  governs every new test title, assertion and annotation here, the DevTools panel is not driven, the
  SSR fixture is not served and the proof is node-side reading of committed text and records with
  mutants (C6, N12).

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/trigger-payoff.js — the pure trigger-payoff join over the record M082 writes
function triggerPayoff(record) {
  return { state, blocks, limit, reason, observed };
}
```

`state` is one of `answered` or `cannot-tell`.

`blocks` is one row per block the record carries, in the record's own `blocks` order and never
re-sorted, each row `{ id, triggers, beforeState, beforeIncrementalHydrationState, afterState,
afterIncrementalHydrationState, outcome, reason }`: `id` is the block's `blockId` verbatim; `outcome`
is `moved` or `cannot-tell`. On a `moved` row `triggers` is the configured trigger strings array the
block's `after` observation carries, verbatim and in the record's own order, `beforeState`,
`beforeIncrementalHydrationState`, `afterState` and `afterIncrementalHydrationState` are the two
observations' own `state` and `incrementalHydrationState` values verbatim, and `reason` is `null`. On
a `cannot-tell` row `triggers` and the four state values are `null` and `reason` is one closed reason
word.

`state` is `answered` when the record is readable and at least one block row has outcome `moved`; it
is `cannot-tell` otherwise.

`limit` is `observation-window-pairing-no-recorded-fired-trigger` when `state` is `answered`, else
`null`.

`reason` is `null` when `state` is `answered`; otherwise one closed reason word:
`no-observed-move`, `no-paired-observation`, `zero-configured-triggers`,
`shared-or-unreadable-observation` or `record-unreadable`, the record's own first cannot-tell cause
in its block order, and `record-unreadable` when the record or a row cannot be read.

`observed` quotes the inputs the join was handed and adds nothing: `{ blockCount, observationCount,
observation }` with `observation` the record's observation object verbatim or `null`.

A block answers a `moved` row only when the record is readable, the block row carries string
`blockId`, `beforeId` and `afterId`, both referenced observations exist and are unshared, the
`before` observation carries `side: 'before'` and the `after` observation carries `side: 'after'`,
each observation carries exactly the nine `DEFER_FIELDS`, the `after` observation's `triggers` array
carries at least one string, and the two observations' `state` or `incrementalHydrationState` differ.
The pairing is the record's own before/after observation pairing, never a fired-trigger claim the
defer record does not carry. The join reads only the record it is handed — no DOM, no page global
(`ng`, `performance`, `window`, `document`), no `chrome.*`, no clock, no URL, no network, no
`process` or `require` and no second record — and writes nothing into the record it is handed.

The join publishes on the global object of whatever world loaded it
`globalThis.angularAiTriggerPayoff` and `globalThis.triggerPayoff` (the same function), beside
`DEFER_FIELDS` (the nine defer-record fields `type`, `state`, `incrementalHydrationState`,
`hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`),
`PAIRING_FIELDS` (`observation`, `observations`, `blocks`, `blockId`, `observationId`, `beforeId`,
`afterId`, `side`), `STATES`, `OUTCOMES` and `REASONS` (the closed lists above), and `LIMIT` (the
limit word above).

## Intent coverage

- SC1

## Acceptance criteria

1. `extension/trigger-payoff.js` publishes the pure join and the published field lists of the
   interface contract, reads only the record it is handed, writes nothing into its input, and leaves
   no mutation; a mutant adding a DOM, page-global, `chrome.*`, clock, URL, network, `process` or
   `require` read reddens naming the token and the file.
2. SC1 is held by `scripts/trigger-payoff.test.mjs`: a block whose recorded before and after
   observations differ produces a `moved` row naming the block, its configured trigger strings
   verbatim in the record's own order and the before and after `state` and
   `incrementalHydrationState` values, with the stated observation-window limit; a mutant naming
   another trigger, another before or after state or reporting a movement for an equal-state block
   reddens naming the block and the value it changed (E1, E2).
3. The trigger strings named are the record's own `triggers` values alone, each verbatim and in the
   record's order: no hardcoded or guessed trigger, no string from another block or field, no
   re-ordering and no de-duplicating; a mutant hardcoding, borrowing, re-ordering or dropping a
   trigger string reddens naming the block and the string it changed (E2).
4. Each rendered trigger string, state word and hydration word is exact code points: no trimming,
   case folding, Unicode normalisation, HTML escaping, locale grouping or other formatting; a mutant
   that trims, folds or formats a value reddens naming what it changed (E3).
5. No finding, pane line or test claims a cause, a remedy, a schematic, a modern-Angular pattern or
   a fired trigger the record does not carry, and the finding states the observation-window pairing
   limit and never claims Angular recorded which trigger fired; a mutant adding a cause, a remedy or
   a fired-trigger claim, or dropping the limit word, reddens naming the line it changed (E20, N1,
   N7).
6. `research/raw/m082-trigger-payoff-record.json` is written only by its own armed writer
   `M082_CAPTURE=1 node --test scripts/trigger-payoff.test.mjs`: it carries the SSR-fixture block's
   before and after observations with the nine defer fields verbatim at each side, the record's own
   observation object verbatim, the one block pairing its `beforeId` and `afterId`, and the
   committed-pair label with its no-live-capture statement; a second armed run moves no byte, the
   default run derives the record exactly and leaves its bytes unmoved, and no record or source is
   hand-edited.
7. `scripts/recordings.json` carries one added row for
   `research/raw/m082-trigger-payoff-record.json` naming `scripts/trigger-payoff.test.mjs` and
   `M082_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it; every empty or comment-only search space is refused by name, every mutant is
   applied to an in-memory copy, and the suite's last test proves every real file it read
   byte-identical by sha256.
8. The Verify runs the armed capture, the unarmed suite with the manifest suite, `npm run check` and
   ends with `npx prettier --check` on every touched file; the Log records the record's before and
   after bytes and sha256, the head captured, the moved and cannot-tell rows, the named mutants and
   that no product source or fixture was changed; no test title, assertion or annotation claims a
   browser drove the panel, the SSR fixture was served or built, or a live capture was taken (N12).

## Verify

```bash
M082_CAPTURE=1 node --test scripts/trigger-payoff.test.mjs && node --test scripts/trigger-payoff.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check extension/trigger-payoff.js scripts/trigger-payoff.test.mjs research/raw/m082-trigger-payoff-record.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the record's before and after bytes and sha256, the head it was captured at, the moved and cannot-tell rows the join answers, the named mutants and that no product source or fixture was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T002): declaring its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17 (M082 T002): plan-files named the head-pinned record research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T002), so its reader suite scripts/trigger-payoff-inputs.test.mjs was declared instead of the record through task-reset --amend-files, committed alone as 5b21115c, and plan-files then reported no T002 finding; landed the pure join extension/trigger-payoff.js with the published lists DEFER_FIELDS, PAIRING_FIELDS, STATES, OUTCOMES, REASONS and LIMIT beside the triggerPayoff and angularAiTriggerPayoff publication, and the armed writer suite scripts/trigger-payoff.test.mjs, which writes the record research/raw/m082-trigger-payoff-record.json behind M082_CAPTURE=1 only: before the capture the record was absent (0 bytes, no sha256), after the capture it is 3053 bytes with sha256 82f4d2b07003d21870bbdd3a26efc736d4cf64684ee0f031990691645d31900a, a second armed run moved no byte, and a fresh re-capture from the same committed observation reproduced that same sha256; the record states capture.head 5b21115c144a49af4fe3b79ba0ad7740ca51eb15 and derives from research/raw/ssr-defer.json read as text at that head; the join over that record answers state answered, limit observation-window-pairing-no-recorded-fired-trigger, reason null and one moved row for ssr-fixture-b0 naming its triggers hydrate on interaction and on idle verbatim in record order, state initial to complete and incrementalHydrationState dehydrated to hydrated, while its cannot-tell rows answer no-observed-move, no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and record-unreadable with no trigger string and no state value; the named in-memory mutants are a hardcoded trigger, a trigger from the before field, a trigger from another block, a re-ordered array, a de-duplicated array, a dropped string, a renamed before state, after state and after hydration word, an invented movement, a movement reported for an equal-state block, a borrowed observation, a trimmed string, a case-folded string, a trimmed array, a fired-trigger claim, a dropped limit word, an added cause, and a DOM, page-global, chrome, clock, URL, network, process or require read added to the module, each reddening naming the block, the token, the value or the code point it changed; the suite is 28 tests unarmed and 29 armed, 45 with scripts/recordings-manifest.test.mjs, and an on-disk dropped-limit mutant reddened 3 of 28 before extension/trigger-payoff.js was restored byte-identical at sha256 3da9500e385c684a5254224057b84fcb3e4bb01a73d9dbbf56628e20f58e33ce; scripts/recordings.json gained the one row naming this record, this suite and M082_CAPTURE=1 with no earlier row dropped, and scripts/gate-integrity.test.mjs gained its SUITE_DIFF_REASONS row appended after the last block; no product source under the panel app, no fixture (spikes/ng222-ssr, spikes/ng222-app), no manifest entry, no dependency and no pinned explainer source was changed, nothing was built or installed, and no browser, DevTools panel drive, served fixture or live capture was claimed or taken
- Landed paths: `extension/trigger-payoff.js`, `scripts/trigger-payoff.test.mjs`, `research/raw/m082-trigger-payoff-record.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs`, `scripts/trigger-payoff-readers.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/recordings-manifest.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/prompt-capability-absent.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs` — each is read from this tree, ready.
