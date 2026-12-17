---
id: T004
title: Prove the cannot-tell answers, the shared-entry limit and the closed reason words, owning SC3
wave: 4
status: pending
deps: [T002]
agent: null
base: null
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
