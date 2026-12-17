---
id: T003
title: Prove the record and join input list, the join's purity and no new page-side instrumentation, owning SC2
wave: 3
status: done
deps: [T002]
agent: build_T003
base: d4c8c661cb0d444f536018184f26689a55fc7472
worktree: null
task_branch: null
files:
  - scripts/trigger-payoff-record-shape.test.mjs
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
---

# T003 — Prove the record and join input list, the join's purity and no new page-side instrumentation, owning SC2

## Context

The finding is produced from the record this milestone writes and nothing else (INTENT SC2): the
defer block fields `ng.ɵgetControlFlowBlocks(node)` returns (`type`, `state`,
`incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`,
`hostNode`, `rootNodes`; C2) plus the record's own before/after observation pairing fields, with no
injected script, no monkey-patch of `ng` or Angular's defer loader, no new DOM, no `chrome.*` mock,
no manifest entry or message type, no network read and no second tap. T002 landed
`extension/trigger-payoff.js` with the published lists `DEFER_FIELDS`, `PAIRING_FIELDS`, `STATES`,
`OUTCOMES`, `REASONS` and `LIMIT`, and wrote its record research/raw/m082-trigger-payoff-record.json through
its own armed writer. The shape to scan is M064's `scripts/import-failure.test.mjs`, which reads its
module's committed text for every forbidden read, and the shape to hold the join pure is M076's
`scripts/story-gap.test.mjs`, which evaluates the committed module in a bare `node:vm` context with
a throw-on-touch host. The shared readers of `scripts/trigger-payoff-readers.mjs` T001 landed read
the record and the join through their pure functions.

No product source other than the join's committed text is inspected as a read here: the fix, if one
is needed, is not this task's — this task only proves SC2 and carries the mutants. The suite is
`scripts/trigger-payoff-record-shape.test.mjs`.

## Approach

- Write `scripts/trigger-payoff-record-shape.test.mjs` as the SC2 proof over committed text and the
  committed record, reading the record and the join through the pure readers of
  `scripts/trigger-payoff-readers.mjs` and evaluating the join from its committed text in a bare
  `node:vm` context; write no file, install nothing and start no browser.
- Prove the one field list (E5): read the record's observations, blocks and observation object and
  assert that an observation row carries `observationId`, `blockId` and `side` plus exactly the nine
  `DEFER_FIELDS` in the committed order, a block row carries exactly `blockId`, `beforeId` and
  `afterId`, and the observation object carries its own committed keys; assert the join's published
  lists equal that record's own field names and that the join reads no top-level field outside
  `observation`, `observations` and `blocks`; a field outside the list, a field missing from it or a
  record/join field list that differs reddens naming the field and both lists.
- Prove the purity and instrumentation scan (E6, E7): strip comments from the join's committed text
  and scan for `document`, `window`, `ng`, `performance`, `chrome`, `Date`, `Intl`, `fetch`,
  `XMLHttpRequest`, `WebSocket`, `require`, `process`, `import(`, URL or path literals, a second
  record path and any timer; scan `scripts/trigger-payoff.test.mjs`'s committed writer text and the
  record for any page-side instrumentation — a monkey-patch of `ng` or a defer loader, an injected
  script, a DOM node, a `chrome.*` member, a manifest entry, a message type or a network read — and
  refuse each token by name; a mutant adding any one read to an in-memory copy of the join or writer
  reddens naming the token and the file (E6, E7).
- Prove held-out E4 with a throw-on-touch host context: install a context whose forbidden host
  members throw when touched, evaluate the join from its committed text, call it twice over the same
  record and assert the two answers are deep-equal in the same block order, that the record object
  handed in carries no new, moved or deleted key after either call (compared by a deep clone taken
  before the calls) and that no throw-on-touch member was reached; a mutant reader that writes into
  its input, re-orders rows, answers differently on a second call or touches a forbidden host member
  reddens naming the field, the second reading or the host member.
- Prove the empty and missing-field cases (E8): a record with zero blocks answers `cannot-tell` with
  `blocks: []`, `reason: 'no-paired-observation'` and `limit: null`; a record missing any of
  `observation`, `observations` or `blocks`, or a row missing one of its declared fields, answers
  `cannot-tell` with `blocks: []` and `reason: 'record-unreadable'`; a record whose observation rows
  are empty answers cannot-tell with `no-paired-observation` for its block; no block, observation,
  field, trigger string or movement is fabricated by the join; a mutant fabricating a block, an
  observation, a field or a trigger string reddens naming it.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written;
  refuse every empty or comment-only search space by name; have the suite's last test prove every
  real file it read byte-identical by sha256; make no test title, assertion or annotation claim the
  DevTools panel was driven, a browser was opened or a live capture was taken (N12).
- Append `scripts/trigger-payoff-record-shape.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  record, product source, fixture or configuration file; do not edit the join or the record — a
  defect found here is reported, never patched outside this task's declared files.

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

- SC2

## Acceptance criteria

1. `scripts/trigger-payoff-record-shape.test.mjs` proves the record and join input list is one
   published list: an observation row carries `observationId`, `blockId` and `side` plus the nine
   `DEFER_FIELDS` in the committed order, a block row carries exactly `blockId`, `beforeId` and
   `afterId`, the observation object carries its own keys, and the join reads no top-level field
   outside `observation`, `observations` and `blocks`; a mutant adding or dropping a field reddens
   naming the field and both lists (E5).
2. SC2 is held including held-out E4: the join is evaluated from its committed text in a bare
   `node:vm` context with a throw-on-touch host context, called twice over the same record and
   asserted deep-equal in the same block order with no key added, moved or deleted in the record and
   no forbidden host member touched; a mutant that mutates its input, re-orders rows, answers
   differently on a second call or adds a DOM, page-global, `chrome.*`, clock, URL, network,
   `process` or `require` read reddens naming the field, the token and the file (E4, E6).
3. The purity and instrumentation scan holds: the join's committed text carries no DOM, page global
   (`ng`, `performance`, `window`, `document`), `chrome.*`, clock, URL, network, `process`, `require`,
   timer or second-record read, and no new page-side instrumentation — no monkey-patch, injected
   script, DOM node, `chrome.*` mock, manifest entry, message type or network read — appears in the
   writer, the record or the join; a mutant adding one reddens naming the token and the file (E6,
   E7).
4. The empty and missing-field cases are answered without invention: a record with zero blocks
   answers cannot-tell with `blocks: []`, `reason: 'no-paired-observation'` and `limit: null`; zero
   observation rows answers cannot-tell with `no-paired-observation` for its block; a record missing
   `observation`, `observations` or `blocks`, or a row missing a declared field, answers cannot-tell
   with `blocks: []` and `reason: 'record-unreadable'`; a mutant fabricating a block, observation,
   field or trigger string reddens naming it (E8).
5. Every mutant is applied to an in-memory copy so the tree is never written, every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/trigger-payoff-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened or a live capture was taken (N12).
6. No record, product source, fixture or configuration file is edited by this task; a defect the
   suite finds is reported naming the file and field, never patched here.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/trigger-payoff-record-shape.test.mjs` appended after its last block so no cited line
   above moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records the published field lists, the scan tokens, the held-out E4
   reading, the mutants and that no record or product source was changed, and the placeholder Log
   line names no path.

## Verify

```bash
node --test scripts/trigger-payoff-record-shape.test.mjs && npm run check && npx prettier --check scripts/trigger-payoff-record-shape.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the field lists compared, the scan tokens read, the throw-on-touch and idempotency readings of the held-out E4 where they sit, the named mutants and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T003): declaring its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17 (M082 T003): plan-files named the head-pinned record research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T003), so its reader suite scripts/trigger-payoff-inputs.test.mjs was declared instead of the record through task-reset --amend-files, committed alone as a4a5a839, and plan-files then reported no T003 finding; landed scripts/trigger-payoff-record-shape.test.mjs proving SC2 over committed text and the committed record research/raw/m082-trigger-payoff-record.json through the pure readers maskStringLiterals and readGateReasons of scripts/trigger-payoff-readers.mjs, evaluating the join extension/trigger-payoff.js from its committed text in bare node:vm contexts; E5 proves one published field list — observation rows carry observationId, blockId and side plus the nine DEFER_FIELDS type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode and rootNodes in that committed order, block rows carry exactly blockId, beforeId and afterId, the observation object carries source, measuredAt and base, PAIRING_FIELDS is observation, observations, blocks, blockId, observationId, beforeId, afterId and side equal to the record's own pairing names, STATES is answered and cannot-tell, OUTCOMES is moved and cannot-tell, REASONS is no-observed-move, no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and record-unreadable, LIMIT is observation-window-pairing-no-recorded-fired-trigger, and the join reads no top-level field outside observation, observations and blocks; E6 strips comments from the join's committed text and scans it clean over 49 forbidden identifiers plus import( and URL/path literals — document, window, ng, performance, navigator, location, localStorage, sessionStorage, chrome, Date, Intl, setTimeout, setInterval, setImmediate, clearTimeout, clearInterval, clearImmediate, requestAnimationFrame, queueMicrotask, URL, URLSearchParams, fetch, XMLHttpRequest, WebSocket, EventSource, require, process, eval, Function, module, exports, __dirname, __filename, readFileSync, writeFileSync, readdirSync, existsSync, otherRecord, secondRecord, records, sendMessage, onMessage, postMessage, createElement, appendChild, insertBefore, addEventListener, dispatchEvent and defineProperty, ɵgetControlFlowBlocks and another module's angularAi global — with 29 in-memory mutants reddening naming the token or literal and extension/trigger-payoff.js; E7 scans the committed writer scripts/trigger-payoff.test.mjs and the record for 28 instrumentation tokens and 11 literal patterns (a monkey-patch of ng or a defer loader, an injected script, a DOM node, a chrome member or mock, a manifest entry, a message type and a network read) and allows only its 9 reader, git, filesystem, crypto and test imports, with 14 writer mutants and 4 record mutants reddening naming the token, literal or field and the file; held-out E4 evaluates the join from its committed text in a bare node:vm context whose 24 forbidden host members throw when touched, calls it twice over the committed record and a two-block copy, asserts the two answers deep-equal in the record's block order, the record unchanged against a deep clone taken before the calls, a fresh context and a frozen record answering the same and none of the 24 traps reached, with mutants writing extra into the input, reversing the rows, drifting on the second call and touching each of 15 forbidden host members each reddening naming the field, the second reading or the host member and extension/trigger-payoff.js; E8 proves a zero-block record answers cannot-tell with blocks [], reason no-paired-observation and limit null, zero observation rows answers cannot-tell with no-paired-observation for its block with null triggers and state values, 22 missing-field records missing observation, observations, blocks, source, measuredAt, base, a row's pairing field or defer field, a block field or carrying a non-object observation row answer cannot-tell with blocks [] and reason record-unreadable, and no block, observation, field, trigger string or movement is fabricated, with mutants fabricating a block, an observation with trigger string and movement and a missing hostNode field each reddening naming it; the gate row test asserts scripts/gate-integrity.test.mjs carries this suite's SUITE_DIFF_REASONS row appended after scripts/trigger-payoff.test.mjs and the N12 test scans this suite's test titles and joined claim pairs so no title, assertion or annotation claims a live surface with title and annotation mutants reddening naming the suite and the claim; the suite is 13 tests and every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, and the last test proves every real file read byte-identical by sha256; an on-disk document-read mutant of extension/trigger-payoff.js reddened 7 of 13 tests naming the token before the module was restored byte-identical at sha256 3da9500e385c684a5254224057b84fcb3e4bb01a73d9dbbf56628e20f58e33ce, and a renamed gate row mutant reddened scripts/trigger-payoff-inputs.test.mjs before scripts/gate-integrity.test.mjs was restored byte-identical at sha256 40d789d78c518502bcfc6192c335baa43f599194aab10dc1c6866be281db7143; scripts/trigger-payoff-inputs.test.mjs was updated in its working-tree manifest and gate assertions because later tasks append rows after its capture.head (19 tests pass; the 155-row record reading at capture.head is unchanged and no expected count was loosened); no record was hand-edited, no product source under the panel app, the join extension/trigger-payoff.js or the SSR defer observation was changed, no fixture, dependency or configuration file was changed, nothing was built or installed, no browser, DevTools panel drive or live capture was claimed or taken, and the stale gate shape record research/raw/m044-gate-shapes.json is not in this task's files and stays for the re-derivation task
- Landed paths: `scripts/trigger-payoff-record-shape.test.mjs`, `scripts/gate-integrity.test.mjs`, `extension/trigger-payoff.js`, `scripts/trigger-payoff-readers.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`
