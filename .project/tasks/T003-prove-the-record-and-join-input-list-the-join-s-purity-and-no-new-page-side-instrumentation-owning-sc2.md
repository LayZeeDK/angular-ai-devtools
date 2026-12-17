---
id: T003
title: Prove the record and join input list, the join's purity and no new page-side instrumentation, owning SC2
wave: 3
status: pending
deps: [T002]
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/defer-payload-record-shape.test.mjs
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
---

# T003 — Prove the record and join input list, the join's purity and no new page-side instrumentation, owning SC2

## Context

The finding is produced from the record this milestone writes and nothing else (INTENT SC2): the
defer block fields `ng.ɵgetControlFlowBlocks(node)` returns (`type`, `state`,
`incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`,
`hostNode`, `rootNodes`; C2) and the page's loaded resource entries from Resource Timing (`name`,
`initiatorType`, `startTime`, `duration`, `transferSize`, `responseStatus`; C3), with no injected
script, no monkey-patch of `ng` or Angular's defer loader, no new DOM, no `chrome.*` mock, no
manifest entry or message type, no network read and no second tap — plus the record's own
observation-window pairing fields. T002 landed `extension/defer-payload-cost.js` with the published
lists `DEFER_FIELDS`, `RESOURCE_FIELDS`, `PAIRING_FIELDS`, `STATES`, `REASONS` and `LIMIT`, and wrote
the record through its own armed writer. The shape to scan is M064's `scripts/import-failure.test.mjs`,
which reads its module's committed text for every forbidden read, and the shape to hold the join
pure is M076's `scripts/story-gap.test.mjs`, which evaluates the committed module in a bare `node:vm`
context with a throw-on-touch host.

No product source other than the join's committed text is inspected as a read here: the fix, if one
is needed, is not this task's — this task only proves SC2 and carries the mutants. The suite is
`scripts/defer-payload-record-shape.test.mjs`.

## Approach

- Write `scripts/defer-payload-record-shape.test.mjs` as the SC2 proof over committed text and the
  committed record, reading the record and the join through the pure readers of
  `scripts/defer-payload-readers.mjs` and evaluating the join from its committed text in a bare
  `node:vm` context; write no file, install nothing and start no browser.
- Prove the one field list (E6): read the record's block rows, resource rows, pairs and observation
  window and assert that a block row carries `blockId` plus exactly the nine `DEFER_FIELDS`, a
  resource row carries `entryId`, `completed` plus exactly the six `RESOURCE_FIELDS`, a pair carries
  exactly `blockId` and `entryId`, and the observation carries exactly the window's `startTime` and
  `endTime`; assert the join's published lists equal that record's own field names and that the join
  reads no top-level field outside `observation`, `blocks`, `resources` and `pairs`; a field outside
  the list, a field missing from it or a record/join field list that differs reddens naming the field
  and both lists.
- Prove the purity scan (E7): strip comments from the join's committed text and scan for `document`,
  `window`, `ng`, `performance`, `chrome`, `Date`, `Intl`, `fetch`, `XMLHttpRequest`, `WebSocket`,
  `require`, `process`, `import(`, URL or path literals, a second record path and any timer; scan the
  record writer's committed text and the record for any page-side instrumentation — a monkey-patch
  of `ng` or a defer loader, an injected script, a DOM node, a `chrome.*` member, a manifest entry,
  a message type or a network read — and refuse each token by name; a mutant adding any one read to
  an in-memory copy of the join or writer reddens naming the token and the file (E7, E9).
- Prove held-out E8 with a throw-on-touch host context: install a context whose forbidden host
  members throw when touched, evaluate the join from its committed text, call it twice over the same
  record and assert the two answers are deep-equal in the same block order, that the record object
  handed in carries no new, moved or deleted key after either call (compared by a deep clone taken
  before the calls) and that no throw-on-touch member was reached; a mutant reader that writes into
  its input, re-orders rows, answers differently on a second call or touches a forbidden host member
  reddens naming the field, the second reading or the host member.
- Prove the empty and missing-field cases (E10): a record with zero blocks answers `cannot-tell` with
  `blocks: []`, `reason: 'no-paired-entry'` and `limit: null`; a record with zero resource entries
  answers cannot-tell with `no-paired-entry` for its block; a record missing any of `observation`,
  `blocks`, `resources` or `pairs`, or a row missing one of its declared fields, answers
  `cannot-tell` with `blocks: []` and `reason: 'record-unreadable'`; no block, entry, field or cost
  is fabricated by the join; a mutant fabricating a block, an entry or a field reddens naming it.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written;
  refuse every empty or comment-only search space by name; have the suite's last test prove every
  real file it read byte-identical by sha256; make no test title, assertion or annotation claim the
  DevTools panel was driven, a browser was opened or a live capture was taken.
- Append `scripts/defer-payload-record-shape.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  record, product source, fixture or configuration file; do not edit the join or the record — a
  defect found here is reported, never patched outside this task's declared files.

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

- SC2

## Acceptance criteria

1. `scripts/defer-payload-record-shape.test.mjs` proves the record and join input list is one
   published list: the block rows carry `blockId` plus the nine `DEFER_FIELDS`, the resource rows
   carry `entryId`, `completed` plus the six `RESOURCE_FIELDS`, the pairs carry `blockId` and
   `entryId`, the observation carries the window's `startTime` and `endTime`, and the join reads no
   top-level field outside `observation`, `blocks`, `resources` and `pairs`; a mutant adding or
   dropping a field reddens naming the field and both lists (E6).
2. SC2 is held including held-out E8: the join is evaluated from its committed text in a bare
   `node:vm` context with a throw-on-touch host context, called twice over the same record and
   asserted deep-equal in the same block order with no key added, moved or deleted in the record and
   no forbidden host member touched; a mutant that mutates its input, re-orders rows, answers
   differently on a second call or adds a DOM, page-global, `chrome.*`, clock, URL, network,
   `process` or `require` read reddens naming the field, the token and the file (E7, E8).
3. The purity and instrumentation scan holds: the join's committed text carries no DOM, page global
   (`ng`, `performance`, `window`, `document`), `chrome.*`, clock, URL, network, `process`, `require`,
   timer or second-record read, and no new page-side instrumentation — no monkey-patch, injected
   script, DOM node, `chrome.*` mock, manifest entry, message type or network read — appears in the
   record writer, the record or the join; a mutant adding one reddens naming the token and the file
   (E7, E9).
4. The empty and missing-field cases are answered without invention: a record with zero blocks
   answers cannot-tell with `blocks: []`, `reason: 'no-paired-entry'` and `limit: null`; zero resource
   entries answers cannot-tell with `no-paired-entry`; a record missing `observation`, `blocks`,
   `resources` or `pairs`, or a row missing a declared field, answers cannot-tell with `blocks: []`
   and `reason: 'record-unreadable'`; a mutant fabricating a block, entry or field reddens naming it
   (E10).
5. Every mutant is applied to an in-memory copy so the tree is never written, every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/defer-payload-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened or a live capture was taken.
6. No record, product source, fixture or configuration file is edited by this task; a defect the
   suite finds is reported naming the file and field, never patched here.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/defer-payload-record-shape.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the published field lists, the scan tokens, the held-out E8 reading,
   the mutants and that no record or product source was changed, and the placeholder Log line names
   no path.

## Verify

```bash
node --test scripts/defer-payload-record-shape.test.mjs && npm run check && npx prettier --check scripts/defer-payload-record-shape.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the field lists compared, the scan tokens read, the throw-on-touch and idempotency readings of the held-out E8 where they sit, the named mutants and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m080-verdict-claims.json (capture.head aa54e9d4, not T003 to re-derive); declare its reader suite scripts/defer-payload-cost-inputs.test.mjs instead
