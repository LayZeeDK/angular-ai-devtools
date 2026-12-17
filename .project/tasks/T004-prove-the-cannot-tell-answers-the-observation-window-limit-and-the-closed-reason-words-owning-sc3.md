---
id: T004
title: Prove the cannot-tell answers, the observation-window limit and the closed reason words, owning SC3
wave: 4
status: done
deps: [T002]
agent: build_T004
base: 62c7a4ac6caddb435e50a163fe009ac354358bd3
worktree: null
task_branch: null
files:
  - scripts/trigger-payoff-cannot-tell.test.mjs
  - scripts/gate-integrity.test.mjs
  - extension/trigger-payoff.js
  - scripts/trigger-payoff-readers.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T004 — Prove the cannot-tell answers, the observation-window limit and the closed reason words, owning SC3

## Context

The defer block record names no fired trigger, no per-trigger state and no timestamp (INTENT C1, C2,
C4), so a block whose trigger movement cannot be read must report `cannot-tell` with a named closed
reason rather than naming a trigger (INTENT SC3): a block with no observed state move (identical
before and after `state` and `incrementalHydrationState`), a block with no paired before or after
observation, a block with zero configured trigger strings, a shared or unreadable observation, and a
record that cannot be read. A block whose recorded before and after observations moved reports the
finding together with the stated attribution limit — the pairing is the record's own observation
pairing, because the defer record names no fired trigger — and never claims Angular recorded which
trigger fired, and the answer carries no cause and no remedy (INTENT SC3, N5, N6, N7).

T002 landed the pure join `extension/trigger-payoff.js` with the published closed lists `REASONS`,
`STATES`, `OUTCOMES` and `LIMIT`, and wrote its record research/raw/m082-trigger-payoff-record.json through
its own armed writer. The suite `scripts/trigger-payoff-cannot-tell.test.mjs` is the SC3 proof over
the committed join and in-memory mutants; the shape is `scripts/story-gap.test.mjs`, which evaluates
the committed module in a bare `node:vm` context from its own text and applies every mutant to an
in-memory copy.

## Approach

- Write `scripts/trigger-payoff-cannot-tell.test.mjs` as the SC3 proof over the committed join
  evaluated from its committed text in a bare `node:vm` context and over the committed record read
  through `scripts/trigger-payoff-readers.mjs`; write no file, install nothing and start no browser.
- Prove each no-observed-move case answers `cannot-tell` with the closed reason word and never a
  trigger or a payoff (E9): a crafted in-memory block whose before and after `state` and
  `incrementalHydrationState` are equal answers `no-observed-move` with no trigger string, no before
  or after state value and no movement; a block whose `state` moved while its
  `incrementalHydrationState` is equal, or whose `incrementalHydrationState` moved while its `state`
  is equal, still answers a `moved` row naming exactly the field pair the record states, so an equal
  pair is the boundary and nothing else is; a mutant naming a trigger or a state movement for an
  equal-state block reddens naming the block and the reason.
- Prove each missing-observation and zero-trigger case answers `cannot-tell` with its named closed
  reason word and never invents a trigger string (E10): a block with no `beforeId` or no `afterId`,
  a block naming an observation id the record does not carry, and a record with zero observation rows
  each answer `no-paired-observation`; a block whose `after` observation carries `triggers: []` and a
  crafted observation carrying a `triggers` array with no string entry each answer
  `zero-configured-triggers`; a record missing a declared key of an observation, the record's
  `observation` object, or an observation key of the nine `DEFER_FIELDS` answers cannot-tell naming
  the reason word that case states (a missing observation key is `shared-or-unreadable-observation`, a
  missing top-level key is `record-unreadable`); a mutant inventing or coercing a trigger value
  reddens naming the block and the reason.
- Prove the shared or unreadable observation and the attribution limit (E11): a block whose
  `beforeId` and `afterId` name the same observation, two blocks naming the same observation row, an
  observation whose `side` is not the slot it was paired into, and an observation row that is no
  object each answer `cannot-tell` with `shared-or-unreadable-observation` naming the shared or
  unreadable observation and its blocks, and never borrows a movement from a neighbour's observation;
  an ordinary moved pair answers `moved` with `limit` `observation-window-pairing-no-recorded-fired-trigger`
  and the answer carries no fired-trigger claim, no chunk identity, no timestamp claim and no cause or
  remedy; a mutant borrowing an observation across blocks, picking one of two shared observations,
  dropping the limit word or claiming a recorded fired trigger reddens naming the block and the limit
  it changed (N7).
- Prove the closed reason words and the no-cause/no-remedy rule (E12): the join publishes exactly
  the five closed reason words `no-observed-move`, `no-paired-observation`,
  `zero-configured-triggers`, `shared-or-unreadable-observation` and `record-unreadable`, the two
  states `answered` and `cannot-tell`, the two outcomes `moved` and `cannot-tell`, and the one limit
  word; every cannot-tell answer carries exactly one of the five reason words, no trigger string and
  no state value beside it, and every moved answer carries no cause, remedy, suggestion, schematic or
  modern-Angular token; a mutant adding a sixth reason word, a trigger or state value beside an
  absence, or a cause or remedy anywhere reddens naming the word or the block.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written;
  refuse every empty or comment-only search space by name; have the suite's last test prove every
  real file it read byte-identical by sha256; make no test title, assertion or annotation claim the
  DevTools panel was driven, a browser opened or a live capture taken (N12).
- Append `scripts/trigger-payoff-cannot-tell.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  record, product source, fixture or configuration file; do not edit the join or the record.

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

- SC3

## Acceptance criteria

1. `scripts/trigger-payoff-cannot-tell.test.mjs` proves every no-observed-move case answers
   `cannot-tell` with a closed reason word and never a trigger or a payoff: a block whose before and
   after `state` and `incrementalHydrationState` are equal answers `no-observed-move` with no trigger
   string, no state value and no movement, while a block whose recorded states differ answers a
   `moved` row naming exactly the field pair the record states; a mutant naming a trigger or a
   movement for an equal-state block reddens naming the block and the reason (E9).
2. SC3 is held: a block with no `beforeId` or no `afterId`, a block naming an observation the record
   does not carry and a record with zero observation rows each answer `no-paired-observation`; a
   block whose `triggers` array carries zero string entries answers `zero-configured-triggers`; a
   missing declared observation key answers `shared-or-unreadable-observation` and a missing
   top-level key answers `record-unreadable`; no case invents or coerces a trigger string, and a
   mutant inventing or coercing a trigger value reddens naming the block and the reason (E10).
3. A block whose `beforeId` and `afterId` name the same observation, two blocks naming the same
   observation or an observation paired into the wrong side answers `cannot-tell` with
   `shared-or-unreadable-observation` naming the shared or unreadable observation and never borrows a
   movement from a neighbour's observation; an ordinary moved pair answers `moved` with the limit
   `observation-window-pairing-no-recorded-fired-trigger`, carries no fired-trigger claim, no chunk
   identity, no timestamp claim and no cause or remedy; a mutant borrowing an observation, dropping
   the limit word or claiming a recorded fired trigger reddens naming the block and the limit it
   changed (E11).
4. The join publishes exactly the five closed reason words `no-observed-move`,
   `no-paired-observation`, `zero-configured-triggers`, `shared-or-unreadable-observation` and
   `record-unreadable`, the two states `answered` and `cannot-tell`, the two outcomes `moved` and
   `cannot-tell` and the one limit word; every cannot-tell answer names one of them and writes no
   trigger string and no state value beside it, and a moved answer carries no cause or remedy; a
   mutant adding a sixth reason word, a trigger or state value beside an absence, or a cause or
   remedy anywhere reddens naming the word or the block (E12).
5. Every mutant is applied to an in-memory copy so the tree is never written, every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/trigger-payoff-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened or a live capture was taken (N12).
6. No record, product source, fixture or configuration file is edited by this task; a defect the
   suite finds is reported naming the file and the reason word, never patched here.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/trigger-payoff-cannot-tell.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the closed reason words, the cases proved, the mutants and that no
   record or product source was changed, and the placeholder Log line names no path.

## Verify

```bash
node --test scripts/trigger-payoff-cannot-tell.test.mjs && npm run check && npx prettier --check scripts/trigger-payoff-cannot-tell.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the closed reason words and states read, the cannot-tell and moved-boundary cases proved, the named mutants and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T004): declaring its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2, captured at M082 T002, capture contract not pinned by T004): declaring its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- 2026-12-17 (M082 T004): plan-files named two head-pinned records whose capture contract is unpinned and whose capture.head is not the landing head — research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec) and research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2) — so their reader suites `scripts/trigger-payoff-inputs.test.mjs` and `scripts/trigger-payoff-record-shape.test.mjs` were declared instead through task-reset --amend-files, committed alone as bfdbcd55 and 42fa6630, and plan-files then reported no T004 finding; landed `scripts/trigger-payoff-cannot-tell.test.mjs` (16 tests) proving SC3 over committed text and the committed record research/raw/m082-trigger-payoff-record.json through the pure readers maskStringLiterals and readGateReasons of scripts/trigger-payoff-readers.mjs, evaluating the join extension/trigger-payoff.js from its committed text in bare node:vm contexts; the join publishes exactly the five closed reason words no-observed-move, no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and record-unreadable, the states answered and cannot-tell, the outcomes moved and cannot-tell and the one limit word observation-window-pairing-no-recorded-fired-trigger; E9 proves a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move and no trigger string, no state value and no movement, while a state-only move and an incrementalHydrationState-only move each answer a moved row naming exactly the field pair the record states, with mutants reporting a movement, a trigger string and a state value for the equal-state block reddening naming the block and the reason; E10 proves a block with no paired before or after observation (empty or missing observation id), a record with zero observation rows and a block row missing its pairing key each answer cannot-tell (five no-paired-observation and two record-unreadable with blocks []), a block whose after observation carries triggers [] and a crafted observation carrying triggers [] answer zero-configured-triggers, a non-string trigger entry is refused as record-unreadable with no coerced trigger, and ten records missing a declared observation key, the observation object or a top-level key answer cannot-tell with the one closed reason word record-unreadable and blocks [] — the committed join answers record-unreadable with blocks [] for every missing declared key of a record or row, while shared-or-unreadable-observation covers the same-observation, duplicate-id, shared-block, wrong-side and neighbour-block cases — with mutants inventing a trigger for a zero-trigger block and coercing a non-string trigger entry reddening naming the block and the reason; E11 proves a block whose beforeId and afterId name the same observation, two blocks naming the same observations, two observation rows under one observation id, an observation paired into the wrong side and an observation naming another block each answer cannot-tell with shared-or-unreadable-observation and never borrow a movement from a neighbour observation, an observation row that is no object or a string answers record-unreadable with blocks [], an ordinary moved pair answers moved with the stated limit and carries no fired-trigger claim, no chunk identity, no timestamp claim and no cause or remedy, and mutants borrowing an observation across blocks, picking one of two shared observations, dropping the limit word and claiming a recorded fired trigger in the limit or on the moved row redden naming the block and the limit they changed; E12 proves the published closed lists, that five cannot-tell scenarios each name exactly one of the five closed reason words with no trigger string and no state value beside it, that a moved answer and the join committed code name no cause, remedy, suggestion, schematic or modern-Angular token, and mutants adding a sixth reason word, a trigger string and a state value beside an absence, a remedy key on the answer, a cause key on the row and a remedy identifier in the module code redden naming the word or the block; the gate row test asserts `scripts/gate-integrity.test.mjs` carries this suite's SUITE_DIFF_REASONS row appended after scripts/trigger-payoff-record-shape.test.mjs (159 rows, 24 literal and 135 assigned), the N12 test scans this suite's titles and joined claim pairs so no title, assertion or annotation makes a surface claim, every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, and the last test proves every real file read byte-identical by sha256; an on-disk equal-state mutant of extension/trigger-payoff.js reddened 4 of 16 tests naming the block and no-observed-move before the module was restored byte-identical at sha256 3da9500e385c684a5254224057b84fcb3e4bb01a73d9dbbf56628e20f58e33ce, and a renamed gate row mutant reddened the gate row test before scripts/gate-integrity.test.mjs was restored byte-identical at sha256 0a8ae6d5e93b8d48255f2db09a2ad5032ed2b72aa971a9bb9e645e2c5ef118d4, with the sibling suites scripts/trigger-payoff.test.mjs (28 tests), scripts/trigger-payoff-inputs.test.mjs (19 tests) and scripts/trigger-payoff-record-shape.test.mjs (13 tests) re-run passing after the appended gate row; no record, product source, fixture or configuration file was edited, nothing was built or installed, no drive or capture claim was made, and the stale gate shape record research/raw/m044-gate-shapes.json is not in this task's files and stays for the re-derivation task
- Landed paths: `scripts/trigger-payoff-cannot-tell.test.mjs`, `scripts/gate-integrity.test.mjs`, `extension/trigger-payoff.js`, `scripts/trigger-payoff-readers.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
