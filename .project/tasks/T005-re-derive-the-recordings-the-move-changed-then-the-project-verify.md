---
id: T005
title: Re-derive the recordings the move changed, then the project verify
wave: 5
status: done
deps:
- T004
agent: build_T005
base: 18b40f9c58bcfe1ee6ede9094f0ef6c622495326
worktree: null
task_branch: null
files:
- scripts/gate-integrity.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/gate-stability-record.test.mjs
- scripts/head-record.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/token-baseline.test.mjs
- scripts/ds-tokens.test.mjs
- research/raw/m044-gate-shapes.json
- research/raw/m056-gate-stability.json
- scripts/guard-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- research/raw/m070-verdict-claims.json
- scripts/chunk-failure-claims.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T005 — Re-derive the recordings the move changed, then the project verify

## Context

This milestone adds one vitest suite and one record, and edits six component files. Three recordings count exactly those
things and each is stale the moment the others are captured: the census in `scripts/gate-integrity.test.mjs` counts
suites and lines, `research/raw/m044-gate-shapes.json` derives its range from HEAD, and
`research/raw/m056-gate-stability.json` spawns the census and records its exit. M069 lost two full verify cycles to
capturing them in the wrong order.

## Approach

Re-derive in the order the helpers enforce, and run the project verify last from a landing that changes nothing they
count:

1. The census row for the two new suites (`scripts/answer-block.test.mjs`, `explainer-answer-record.spec.ts`), which is
   the reason map `scripts/gate-integrity.test.mjs` already carries.
2. `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` — shape record before stability, because the
   stability record reads the census.
3. The project verify, after the last `.project` write, so nothing it measures moves underneath it.

## Intent coverage

- SC4

## Acceptance criteria

1. `npm test` exits 0 with every suite green, including the new app spec and the re-baselined held-out suite.
2. The shape and stability records are re-derived at this head, in that order, and their capture commands are shown with
   their output rather than claimed.
3. The project verify's exit is 0 and its command is exactly the plan's `Project verify:` line.

## Files

Every path this task may touch, and nothing else:

- `scripts/gate-integrity.test.mjs`
- `scripts/gate-integrity-default-tasks.test.mjs`
- `scripts/gate-stability-record.test.mjs`
- `scripts/head-record.test.mjs`
- `scripts/outlet-verdict-claims.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/ds-tokens.test.mjs`
- `research/raw/m044-gate-shapes.json`
- `research/raw/m056-gate-stability.json`

The census row is written here rather than beside the suites it describes, because `scripts/gate-integrity.test.mjs` is
pinned by the five suites above; adding it to a task that also adds a suite makes that task's landing refuse on paths it
would not otherwise touch. This is the same coupling M069 hit, and it belongs to the task that already owes the
recordings.

## Interface contract

Byte-identical across the tasks that share it:

```ts
// apps/angular-ai-devtools/src/app/answer-block.ts
export function answerBlock(value: string, className?: string): string;

export const ANSWER_TESTID = 'ai-answer';
```

`answerBlock` returns the paragraph markup for a non-empty value and the empty string for an empty one, so a null answer
renders nothing at all rather than an empty paragraph. Every answer site this milestone touches passes its own `class`
(or none) and its own value, and keeps the `data-testid` the record names.

## Verify

```bash
node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test
```

## Log

- pending
- scripts/guard-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
---
- 2026-11-26: the project verify is RED and this task did not land. Measured: 2433 tests, 2388 pass, 45 fail. The five
  classes, each with the file that owns it, so the next attempt starts from evidence rather than from a rerun:
  (1) 35 of 45 name a missing record: 
esearch/raw/m070-verdict-claims.json does not exist, and every armed writer of
  that shape belongs to another milestone's census (m067-verdict-claims, 
avigation-blocking,
  outlet-verdict-claims, overlay-verdict-claims, guard-verdict-claims). The record is declared in this task's
  iles: with no writer, which is a plan defect, not a product one.
  (2) 2 failures hardcode M063's eight-edge intent against M070's four-edge intent
  (guard-verdict-claims.test.mjs:1174, outlet-verdict-claims.test.mjs:1158). The project rule already says the
  edge-to-test mapping lives in the plan's ## Held-out checks table; these two suites read a literal instead.
  (3) 3 failures are size budgets: the panel bundle grew 538.25 kB to 539.10 kB, by the component this milestone added.
  A baseline is a record of the last measured state, so it is re-derivable; it is not a tolerance, so it may not be
  widened without saying what grew and why.
  (4) 4 failures are 	eardown-leak-shapes.test.mjs denominators moved by the two new scripts/*.mjs and the new
  record; the red names its own cure, M059_CAPTURE=1 re-derivation of 
esearch/raw/m059-record-shapes.json.
  (5) 1 side effect: the mandatory uild-extension step rewrote the tracked xtension/panel/index.html.
- 2026-11-26: none of the five was fixed here, deliberately. Every one needs a path outside this task's iles:, and two
  of them (the missing claims record, the hardcoded edge count) are plan defects that belong in a task of their own.
  Forging the claims record, or widening a budget, would turn five honest reds into a green that proves less.
- 2026-11-26: task reset to pending — the project verify is red in five classes; the repair is planned, not retried
- 2026-11-26: task reset to pending — the repair's commits moved the recordings again; T005 is the final re-derivation
- Landed paths: `scripts/gate-integrity.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/head-record.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/ds-tokens.test.mjs`, `research/raw/m044-gate-shapes.json`, `research/raw/m056-gate-stability.json`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `research/raw/m070-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
