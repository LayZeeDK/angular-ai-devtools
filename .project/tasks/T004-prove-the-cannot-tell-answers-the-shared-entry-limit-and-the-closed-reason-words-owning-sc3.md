---
id: T004
title: Prove the cannot-tell answers, the shared-entry limit and the closed reason words, owning SC3
wave: 4
status: done
deps: [T002]
agent: build_T004
base: 3b3ba9726ad463569874fea2c8fbf749d91a1f0b
worktree: null
task_branch: null
files:
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/gate-integrity.test.mjs
  - extension/defer-payload-cost.js
  - scripts/defer-payload-readers.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
---

# T004 — Prove the cannot-tell answers, the shared-entry limit and the closed reason words, owning SC3

## Context

The defer block record names no chunk, URL, size or timestamp (INTENT C2), so a block with no loaded
chunk must report cannot-tell with a named reason and never zero bytes (INTENT SC3): a block with no
paired entry, a block whose `state` is not `complete` or whose `incrementalHydrationState` is not
`hydrated`, a record whose resource list is empty, a paired entry whose `transferSize` is absent, null,
NaN, a string, negative or infinite, a block paired with more than one entry, one entry paired with
several blocks, and a record that cannot be read. A block the record pairs with one entry reports
the cost together with the stated attribution limit — the pairing is the record's observation-window
pairing, because the defer record names no chunk itself — and never claims Angular recorded which
chunk a block loaded, and the answer carries no cause and no remedy (INTENT SC3, N5-N7).

T002 landed the pure join `extension/defer-payload-cost.js` with the published closed lists
`REASONS`, `STATES` and `LIMIT`, and wrote the record through its own armed writer. The suite
`scripts/defer-payload-cannot-tell.test.mjs` is the SC3 proof over the committed join and in-memory
mutants; the shape is `scripts/story-gap.test.mjs`, which evaluates the committed module in a bare
`node:vm` context from its own text and applies every mutant to an in-memory copy.

## Approach

- Write `scripts/defer-payload-cannot-tell.test.mjs` as the SC3 proof over the committed join
  evaluated from its committed text in a bare `node:vm` context and over the committed record read
  through `scripts/defer-payload-readers.mjs`; write no file, install nothing and start no browser.
- Prove each no-loaded-chunk case answers `cannot-tell` with the closed reason word and never zero
  bytes (E11): a block whose `state` is `initial`, `placeholder`, `loading` or `error` answers
  `block-not-loaded` with no cost and no URL; a block in `state: complete` whose
  `incrementalHydrationState` is `not-configured` or `dehydrated` answers `block-not-loaded`; a block
  with no paired entry, a record whose resource list is empty and a record with no pair all answer
  `no-paired-entry`; the answer never writes `transferSize: 0`, a zero-byte cost or an empty cost
  string in place of the reason; a mutant reporting zero bytes for the absence reddens naming the
  block and the reason.
- Prove the `transferSize` boundary (E12): a paired entry whose `transferSize` is absent, `null`,
  `NaN`, a string, a negative number or `Infinity` — and an entry not completed or whose `startTime`
  lies outside the observation window — answers `cannot-tell` with `missing-or-non-numeric-size`
  (respectively `no-paired-entry` for the uncompleted or out-of-window entry) naming the missing or
  unusable field and never `0`; a `transferSize` of `0` the entry states is reported as the `0` the
  entry states with `field: 'transferSize'` and never confused with the absent entry; a mutant
  coercing a missing or non-numeric size to `0` or rejecting a measured `0` reddens naming which it
  changed.
- Prove the attribution limit and sharing rule (E13): a block paired with more than one entry, or
  one entry paired with several blocks, answers `cannot-tell` with `shared-entry-or-block` naming the
  shared entries or blocks in the record's own order and never picks one, borrows a size or reports a
  per-block cost; an ordinary single pair answers `cost` with `limit`
  `observation-window-pairing-no-recorded-chunk-identity` and the answer carries no chunk identity,
  no claim that Angular recorded the chunk and no cause or remedy; a mutant picking one of several
  shared entries, dropping a shared entry, dropping the limit word or claiming a recorded chunk
  identity reddens naming the block and the limit it changed.
- Prove the closed reason words and the no-cause/no-remedy rule (E14): the join publishes exactly
  the five closed reason words `no-paired-entry`, `block-not-loaded`, `missing-or-non-numeric-size`,
  `shared-entry-or-block` and `record-unreadable`, the two states `answered` and `cannot-tell`, and
  the one limit word; every cannot-tell answer carries exactly one of the five reason words, no cost
  and no URL beside it, and every answered-cost answer carries no cause, remedy, suggestion or
  remedy-shaped token; a mutant adding a sixth reason word, a cost or URL beside an absence, or a
  cause or remedy anywhere reddens naming the word or the block.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written;
  refuse every empty or comment-only search space by name; have the suite's last test prove every
  real file it read byte-identical by sha256; make no test title, assertion or annotation claim the
  DevTools panel was driven, a browser opened or a live capture taken.
- Append `scripts/defer-payload-cannot-tell.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  record, product source, fixture or configuration file; do not edit the join or the record.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/defer-payload-cost.js — the pure defer-payload-cost join over the record M081 writes
function deferPayloadCost(record) {
  return { state, blocks, limit, reason, observed };
}
```

`state` is one of `answered` or `cannot-tell`.

`blocks` is one row per block the record carries, in the record's own `blocks` order and never
re-sorted, each row `{ id, state, incrementalHydrationState, triggers, outcome, name, transferSize,
field, reason }`: `id` is the block's `blockId` verbatim; `state`, `incrementalHydrationState` and
`triggers` are the block's own defer-record fields verbatim; `outcome` is `cost` or `cannot-tell`. On
a `cost` row `name` is the paired entry's `name` verbatim, `transferSize` its `transferSize` value
verbatim, `field` is `transferSize`, and `reason` is `null`. On a `cannot-tell` row `name`,
`transferSize` and `field` are `null` and `reason` is one closed reason word.

`state` is `answered` when the record is readable and at least one block row has outcome `cost`; it
is `cannot-tell` otherwise.

`limit` is `observation-window-pairing-no-recorded-chunk-identity` when `state` is `answered`, else
`null`.

`reason` is `null` when `state` is `answered`; otherwise one closed reason word: `no-paired-entry`,
`block-not-loaded`, `missing-or-non-numeric-size`, `shared-entry-or-block` or `record-unreadable`,
the record's own first cannot-tell cause in its block order, and `record-unreadable` when the record
or a row cannot be read.

`observed` quotes the inputs the join was handed and adds nothing: `{ blockCount, resourceCount,
window }` with `window` the record's observation-window object verbatim or `null`.

A block answers a `cost` row only when its `state` is `complete` and its
`incrementalHydrationState` is `hydrated`, it is paired with exactly one completed entry whose
`startTime` lies inside the record's observation window, that entry is paired with no other block,
and the entry's `transferSize` is a non-negative finite number; the pairing is the record's
observation-window pairing, never a chunk identity the defer record names. A measured `transferSize`
of `0` is answered as `0` with `field: 'transferSize'`, never as an absence. The join reads only the
record it is handed — no DOM, no page global (`ng`, `performance`, `window`, `document`), no
`chrome.*`, no clock, no URL, no network, no `process` or `require` and no second record — and writes
nothing into the record it is handed.

The join publishes on the global object of whatever world loaded it
`globalThis.angularAiDeferPayloadCost` and `globalThis.deferPayloadCost` (the same function), beside
`DEFER_FIELDS` (the nine defer-record fields `type`, `state`, `incrementalHydrationState`,
`hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`),
`RESOURCE_FIELDS` (the six resource-entry fields `name`, `initiatorType`, `startTime`, `duration`,
`transferSize`, `responseStatus`), `PAIRING_FIELDS` (`observation`, `pairs`, `blockId`, `entryId`,
`completed`), `STATES` and `REASONS` (the closed lists above), and `LIMIT` (the limit word above).

## Intent coverage

- SC3

## Acceptance criteria

1. `scripts/defer-payload-cannot-tell.test.mjs` proves every no-loaded-chunk case answers
   `cannot-tell` with a closed reason word and never zero bytes: a block in `initial`, `placeholder`,
   `loading` or `error`, a block whose `incrementalHydrationState` is not `hydrated`, a block with no
   paired entry, an empty resource list and an empty pair list each answer with no cost and no URL; a
   mutant reporting zero bytes, a zero cost or an empty cost string for the absence reddens naming
   the block and the reason (E11).
2. SC3 is held: a paired entry with an absent, null, NaN, string, negative or infinite
   `transferSize` answers `cannot-tell` with `missing-or-non-numeric-size` and never `0`, an
   uncompleted or out-of-window entry answers `no-paired-entry`, and a measured `transferSize` of `0`
   is answered as the `0` the entry states with `field: 'transferSize'`; a mutant coercing a missing
   or non-numeric size to `0` or rejecting a measured `0` reddens naming which it changed (E12).
3. A block paired with more than one entry or one entry paired with several blocks answers
   `cannot-tell` with `shared-entry-or-block` naming the shared entries or blocks in the record's own
   order, never picks one, borrows a size or reports a per-block cost; an ordinary single pair
   answers `cost` with the limit `observation-window-pairing-no-recorded-chunk-identity` and carries
   no chunk identity and no claim that Angular recorded the chunk; a mutant picking one, dropping a
   shared entry, dropping the limit word or claiming a recorded chunk identity reddens naming the
   block and the limit it changed (E13).
4. The join publishes exactly the five closed reason words `no-paired-entry`, `block-not-loaded`,
   `missing-or-non-numeric-size`, `shared-entry-or-block` and `record-unreadable`, the two states and
   the one limit word; every cannot-tell answer names one of them and writes no cost, no URL and no
   cause or remedy beside it, and an answered-cost answer carries no cause or remedy; a mutant adding
   a sixth reason word, a cost or URL beside an absence, or a cause or remedy anywhere reddens naming
   the word or the block (E14).
5. Every mutant is applied to an in-memory copy so the tree is never written, every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/defer-payload-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened or a live capture was taken.
6. No record, product source, fixture or configuration file is edited by this task; a defect the
   suite finds is reported naming the file and the reason word, never patched here.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/defer-payload-cannot-tell.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the closed reason words, the cases proved, the mutants and that no
   record or product source was changed, and the placeholder Log line names no path.

## Verify

```bash
node --test scripts/defer-payload-cannot-tell.test.mjs && npm run check && npx prettier --check scripts/defer-payload-cannot-tell.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the closed reason words and states read, the cannot-tell and measured-zero cases proved, the named mutants and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m080-verdict-claims.json (capture.head aa54e9d4, not T004 to re-derive); declare its reader suite scripts/defer-payload-cost-inputs.test.mjs instead
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-defer-payload-cost-inputs.json (capture.head 425fb5d2, not T004 to re-derive); declare its reader suite scripts/defer-payload-record-shape.test.mjs instead
- 2026-12-17: amended files declared `scripts/defer-payload-cost-inputs.test.mjs` and `scripts/defer-payload-record-shape.test.mjs` (53 declared paths) for the two head-pinned records plan-files named — `research/raw/m080-verdict-claims.json` (capture.head aa54e9d4) and `research/raw/m081-defer-payload-cost-inputs.json` (capture.head 425fb5d2) — neither T004 to re-derive; the task file was committed alone as cec11117, re-activated as build_T004 at cec11117, and `plan-files` then carried no T004 finding. The two amended suites are also the two suites whose own gate-row assertions T004's appended row moves.
- 2026-12-17: wrote `scripts/defer-payload-cannot-tell.test.mjs` as the SC3 proof over the committed join `extension/defer-payload-cost.js`, the committed record `research/raw/m081-defer-payload-record.json` and the pure readers of `scripts/defer-payload-readers.mjs` (`maskStringLiterals` and `readGateReasons`): 13 passing tests in 6 suites, the join evaluated from its committed text in bare `node:vm` contexts, the record's own pair and unpaired block located from the record rather than spelled, no file written, nothing installed, nothing opened, and every mutant applied to an in-memory copy so the tree is never written.
- Closed reason words and states read (E14): `REASONS` exactly the five closed words `no-paired-entry`, `block-not-loaded`, `missing-or-non-numeric-size`, `shared-entry-or-block` and `record-unreadable`; `STATES` `answered` and `cannot-tell`; `LIMIT` `observation-window-pairing-no-recorded-chunk-identity`. Six cannot-tell scenarios — a record with no pair at all, a block whose state is not complete, a paired entry whose transferSize is a string, a block paired with more than one entry, a record that is not an object and a record with no observation span — each answer one of the five words at the answer's own `reason` with no cost, no URL and no cause, and the committed record's paired block `labelled-sample-b0` answers `cost` with the entry name and transferSize 372 verbatim while its unpaired block `ssr-fixture-b0` answers `no-paired-entry`.
- E11 cases proved: `labelled-sample-b0` in state `initial`, `placeholder`, `loading` and `error` and at `incrementalHydrationState` `not-configured` and `dehydrated` each answered `cannot-tell`/`block-not-loaded` with name, transferSize and field null and the paired entry URL absent from the answer; the unpaired block `ssr-fixture-b0`, an empty pair list, an empty resource list and a record whose paired entry is gone each answered `no-paired-entry` with no numeric transferSize, no zero-byte cost, no cost row and no empty cost string.
- E12 cases proved: a paired entry whose `transferSize` is absent, null, `NaN`, a string, `-1` or `Infinity` answered `cannot-tell`/`missing-or-non-numeric-size` with transferSize null and never 0, the `NaN` and `Infinity` read across the world boundary as the numbers they are rather than as the `null` a JSON round trip would make of them; an uncompleted entry and entries starting at 50 and 57, outside the observation window 51..56, answered `no-paired-entry` while entries starting at the inclusive window edges 51 and 56 answered cost; a measured `transferSize` of 0 answered `cost` with transferSize 0 and `field: 'transferSize'` beside the same record's absent size answering `missing-or-non-numeric-size`.
- E13 cases proved: the committed ordinary single pair answered `answered` with `limit` `observation-window-pairing-no-recorded-chunk-identity`, with no chunk-shaped key, no chunk or bundle file name and no `chunk`, `recorded` or `Angular` claim anywhere in the answer; a block paired with two entries and one entry paired with both blocks each answered `cannot-tell`/`shared-entry-or-block` in the record's own block order, picking no entry, borrowing no size and reporting no per-block cost.
- Named in-memory mutants (nineteen, each applied to an in-memory copy): a zero-byte cost row for a block that is not loaded; `transferSize` 0 on a cannot-tell row; an empty cost string on a cannot-tell row; a zero-byte cost row for a block with no paired entry; a missing or non-numeric size coerced to 0, once beside a measured 0; a measured 0 rejected; the observation window end read as exclusive; the one shared entry picked of several; the shared entry dropped; the limit word dropped; a recorded chunk identity claimed; a sixth reason word `shared-chunk-identity` added; a URL beside an absence; a cost beside an absence; a remedy key on the answer; a cause key on a cost row; a remedy-shaped value in a cost row; and the gate row removed. Each reddened naming the block and the reason word, field, token, limit or edge it moved.
- Proof of life on the tree: shortening `LIMIT` in `extension/defer-payload-cost.js` (before sha256 a598eab6cc67274c6ac998235588a702c2104ed3f21639a84408c5a3d1bfe4f8, mutated 9c32af4e554f74ee0760613502d0546fe7bd940423cf0e0bc6ed18d0abaaa6d9) reddened `scripts/defer-payload-cannot-tell.test.mjs` (E12, E13 and E14), `scripts/defer-payload-cost.test.mjs` and `scripts/defer-payload-record-shape.test.mjs` (E6), 6 of 51 tests failing; stripping the appended gate block from `scripts/gate-integrity.test.mjs` (before sha256 a062dea075744b0445f278991caf2fd2b30e98836ead62abb0ffc237da83cc95, mutated c98aecfb8bbe0dc8357654cf29a2cd76daf6899337f2fb114f44e25e6cea8c3b) reddened the `scripts/defer-payload-cannot-tell.test.mjs` gate-row test and `scripts/defer-payload-cost-inputs.test.mjs` (151 rows where 148 + 4 are derived), 2 of 31 tests failing. Both files were restored byte-identical — `extension/defer-payload-cost.js` at a598eab6cc67274c6ac998235588a702c2104ed3f21639a84408c5a3d1bfe4f8 and `scripts/gate-integrity.test.mjs` at a062dea075744b0445f278991caf2fd2b30e98836ead62abb0ffc237da83cc95.
- Suites re-run with counts: `scripts/defer-payload-cannot-tell.test.mjs` 13 tests (6 suites), `scripts/defer-payload-record-shape.test.mjs` 12 tests (7 suites), `scripts/defer-payload-cost.test.mjs` 26, `scripts/defer-payload-cost-inputs.test.mjs` 18, `scripts/capability-guidance-inputs.test.mjs` 21, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-tokens.test.mjs` 21, `scripts/prompt-capability-guide.test.mjs` 18, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/gate-integrity-default-tasks.test.mjs` 9, `scripts/head-record.test.mjs` 17, `scripts/prompt-capability.test.mjs` 27, `scripts/recordings-manifest.test.mjs` 15, `scripts/copy-check.test.mjs` 33, `scripts/m068-verdict-claims.test.mjs` 16, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/story-explain-mutants.test.mjs` 27, `scripts/chunk-failure-claims.test.mjs` 14, `scripts/story-explain.test.mjs` 32, `scripts/story-gap-inputs.test.mjs` 12, `scripts/story-gap-mutants.test.mjs` 32, `scripts/storybook-mutants.test.mjs` 24, `scripts/token-baseline.test.mjs` 38, `scripts/story-gap.test.mjs` 42, `scripts/tutor-answer.test.mjs` 15, `scripts/tutor-record-shapes.test.mjs` 19, `scripts/guard-record-shapes.test.mjs` 10, `scripts/outlet-record-shapes.test.mjs` 7, `scripts/tutor-signals-shapes.test.mjs` 23 and `scripts/teardown-leak.test.mjs` 18 all passed. The pre-existing red suites outside T004's change — `scripts/gate-integrity.test.mjs` (stale gate-shape recording owned by T010; suiteDiff.examined 294 -> 298), `scripts/ds-story-inputs.test.mjs`, `scripts/story-explain-inputs.test.mjs` and `scripts/showcase-stories-inputs.test.mjs` (staled input records owned by T009), `scripts/navigation-blocking.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs` and `scripts/outlet-verdict-claims.test.mjs` (awaiting T007 and T006 census) and `scripts/teardown-leak-shapes.test.mjs` (stale shape counts) — were not edited, and no other task's Log or record was touched.
- `scripts/defer-payload-record-shape.test.mjs` was amended only where T004's appended row moved its assertion: its former row-is-last assertion became the assertion that its row travels in an appended `Object.assign` block (row index >= the literal declaration's row count) and stands after the `scripts/defer-payload-cost.test.mjs` row, and its removed-row mutant now cuts the block that carries its own row rather than the last block; `scripts/defer-payload-cost-inputs.test.mjs` amended its working-gate row count from + 3 to + 4 and added the assertion that `scripts/defer-payload-cannot-tell.test.mjs` carries a row. No earlier assertion was weakened, no expected count was loosened and no other suite was changed.
- No record, product source, fixture or configuration file was edited: `extension/defer-payload-cost.js`, `research/raw/m081-defer-payload-record.json` and `scripts/defer-payload-readers.mjs` were read only, and the whole of this task's change sits in `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/gate-integrity.test.mjs` (one `SUITE_DIFF_REASONS` row appended after its last block so no cited line above moves), `scripts/defer-payload-record-shape.test.mjs` and `scripts/defer-payload-cost-inputs.test.mjs`.
- Verify: `node --test scripts/defer-payload-cannot-tell.test.mjs` 13 tests in 6 suites, 13 pass and 0 fail; `npm run check` exited 0 (tsc, lint:skills, verify:skills, check:skills, check:panel, check:extension, check:companion, gate:verification, gate:archive-paths, gate:fix-record 0 findings and format:check); `npx prettier --check scripts/defer-payload-cannot-tell.test.mjs scripts/gate-integrity.test.mjs` printed All matched files use Prettier code style!.
- Landed paths: `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/defer-payload-record-shape.test.mjs` and `scripts/defer-payload-cost-inputs.test.mjs`; the join and the record were read only, not changed.
